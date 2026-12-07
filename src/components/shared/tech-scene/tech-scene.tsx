"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

/**
 * Escena 3D fotorrealista para encabezados (modo claro y oscuro): procesador "AI"
 * sobre una plataforma metálica, paneles de vidrio con íconos, pistas de circuito
 * con pulsos de luz y piso reflejante. Usa materiales PBR, iluminación de entorno
 * (RoomEnvironment), sombras suaves, reflejos reales y bloom. Es decorativa (aria-hidden) y:
 * - se pausa cuando sale de pantalla o la pestaña está oculta;
 * - respeta `prefers-reduced-motion` (dibuja un solo cuadro estático);
 * - si WebGL no está disponible, queda el fondo CSS.
 */

export type TechSceneTheme = "light" | "dark";

type Palette = {
  background: number;
  cyan: number;
  purple: number;
  lime: number;
  floor: number;
  /** Tinte del reflejo del piso. */
  reflection: number;
  platform: number;
  platformMetalness: number;
  substrate: number;
  glass: number;
  grid: number;
  gridOpacity: number;
  envIntensity: number;
  keyLight: number;
  exposure: number;
  /** Intensidad de los materiales emisivos (lo que pasa del umbral produce bloom). */
  emissive: number;
  bloom: { strength: number; radius: number; threshold: number };
  particles: number;
  particleOpacity: number;
  additive: boolean;
};

const PALETTES: Record<TechSceneTheme, Palette> = {
  dark: {
    background: 0x060a1f,
    cyan: 0x4fd8f0,
    purple: 0x8b5cf6,
    lime: 0xb8f23a,
    floor: 0x0b1130,
    reflection: 0x6f7fb8,
    platform: 0x1a2142,
    platformMetalness: 0.85,
    substrate: 0x0c1428,
    glass: 0xcfe0ff,
    grid: 0x3a4ca8,
    gridOpacity: 0.22,
    envIntensity: 0.8,
    keyLight: 1.8,
    exposure: 1,
    emissive: 3,
    bloom: { strength: 0.55, radius: 0.4, threshold: 1 },
    particles: 0xa9dcff,
    particleOpacity: 0.7,
    additive: true,
  },
  light: {
    background: 0xf4f7fa,
    cyan: 0x1a9bd7,
    purple: 0x7c3aed,
    lime: 0x65a30d,
    floor: 0xe2e8ef,
    reflection: 0xa9b4c2,
    platform: 0xe6ebf1,
    platformMetalness: 0.25,
    substrate: 0x13203a,
    glass: 0xe4f1ff,
    grid: 0x9fb2c7,
    gridOpacity: 0.35,
    envIntensity: 0.75,
    keyLight: 1.7,
    exposure: 0.95,
    emissive: 3.2,
    bloom: { strength: 0.3, radius: 0.35, threshold: 2 },
    particles: 0x36a9e1,
    particleOpacity: 0.4,
    additive: false,
  },
};

/** Ejes de pantalla en el plano del piso (la cámara mira en diagonal). */
const RIGHT = new THREE.Vector3(1, 0, -1).normalize();
const FRONT = new THREE.Vector3(1, 0, 1).normalize();

function place(sx: number, y: number, sz: number) {
  return new THREE.Vector3().addScaledVector(RIGHT, sx).addScaledVector(FRONT, sz).setY(y);
}

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void, srgb = true) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function createGlowTexture() {
  return canvasTexture(128, (ctx, s) => {
    const gradient = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.3, "rgba(255,255,255,0.35)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, s, s);
  });
}

/** Máscara radial del piso: deja ver el reflejo cerca del centro y lo oculta a lo lejos. */
function createFloorAlpha() {
  return canvasTexture(
    256,
    (ctx, s) => {
      const gradient = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      gradient.addColorStop(0, "rgb(190,190,190)");
      gradient.addColorStop(0.35, "rgb(205,205,205)");
      gradient.addColorStop(0.6, "rgb(255,255,255)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, s, s);
    },
    false,
  );
}

/** Aluminio cepillado (vetas horizontales finas). */
function createBrushedTexture() {
  return canvasTexture(512, (ctx, s) => {
    ctx.fillStyle = "#c4cad3";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 1400; i++) {
      const y = Math.random() * s;
      const shade = 170 + Math.floor(Math.random() * 70);
      ctx.strokeStyle = `rgba(${shade},${shade + 4},${shade + 10},${0.15 + Math.random() * 0.25})`;
      ctx.lineWidth = Math.random() * 1.4;
      ctx.beginPath();
      const x = Math.random() * s;
      ctx.moveTo(x - s * 0.6, y);
      ctx.lineTo(x + s * 0.6, y);
      ctx.stroke();
    }
  });
}

/** Grabado láser del procesador: "AI" y marco (se usa como mapa emisivo). */
function createChipMarkTexture() {
  return canvasTexture(512, (ctx, s) => {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(56, 56, s - 112, s - 112, 36);
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "800 210px Manrope, Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("AI", s / 2, s / 2 + 12);
    ctx.font = "600 30px Manrope, Inter, system-ui, sans-serif";
    ctx.globalAlpha = 0.6;
    ctx.fillText("AVI·LABS  X1", s / 2, s - 96);
  });
}

type IconKind = "code" | "database" | "chart" | "cloud";

function createIconTexture(kind: IconKind) {
  return canvasTexture(256, (ctx) => {
    ctx.strokeStyle = "#fff";
    ctx.fillStyle = "#fff";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();

    switch (kind) {
      case "code":
        ctx.moveTo(92, 82);
        ctx.lineTo(48, 128);
        ctx.lineTo(92, 174);
        ctx.moveTo(164, 82);
        ctx.lineTo(208, 128);
        ctx.lineTo(164, 174);
        ctx.moveTo(144, 70);
        ctx.lineTo(112, 186);
        ctx.stroke();
        break;
      case "database":
        ctx.ellipse(128, 72, 62, 20, 0, 0, Math.PI * 2);
        for (const y of [111, 150, 186]) {
          ctx.moveTo(190, y);
          ctx.ellipse(128, y, 62, 20, 0, 0, Math.PI);
        }
        ctx.moveTo(66, 72);
        ctx.lineTo(66, 186);
        ctx.moveTo(190, 72);
        ctx.lineTo(190, 186);
        ctx.stroke();
        break;
      case "chart":
        [52, 82, 112, 142].forEach((height, index) => {
          ctx.roundRect(60 + index * 38, 196 - height, 24, height, 5);
        });
        ctx.fill();
        break;
      case "cloud":
        ctx.moveTo(88, 172);
        ctx.lineTo(180, 172);
        ctx.arc(180, 142, 30, Math.PI / 2, -Math.PI / 2, true);
        ctx.arc(132, 118, 46, -0.15, -2.9, true);
        ctx.arc(88, 142, 30, -1.6, Math.PI / 2, true);
        ctx.closePath();
        ctx.stroke();
        break;
    }
  });
}

/** Contorno cerrado de un rectángulo redondeado (para el filo luminoso de los paneles). */
function roundedRectCurve(width: number, height: number, radius: number) {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  const points = shape.getSpacedPoints(160).map((point) => new THREE.Vector3(point.x, point.y, 0));
  points.pop();
  return new THREE.CatmullRomCurve3(points, true, "catmullrom", 0.1);
}

/** Polilínea con esquinas redondeadas (pistas de circuito). */
function roundedPolyline(points: THREE.Vector3[], radius: number) {
  const path = new THREE.CurvePath<THREE.Vector3>();
  let start = points[0].clone();
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const corner = points[i];
    const next = points[i + 1];
    const inDir = corner.clone().sub(prev).normalize();
    const outDir = next.clone().sub(corner).normalize();
    const r = Math.min(radius, corner.distanceTo(prev) / 2, corner.distanceTo(next) / 2);
    const a = corner.clone().addScaledVector(inDir, -r);
    const b = corner.clone().addScaledVector(outDir, r);
    path.add(new THREE.LineCurve3(start, a));
    path.add(new THREE.QuadraticBezierCurve3(a, corner.clone(), b));
    start = b;
  }
  path.add(new THREE.LineCurve3(start, points[points.length - 1].clone()));
  return path;
}

const CARDS: { icon: IconKind; accent: "cyan" | "purple"; sx: number; y: number; sz: number }[] = [
  { icon: "code", accent: "cyan", sx: -3.4, y: 2.35, sz: -1.3 },
  { icon: "chart", accent: "purple", sx: 3.5, y: 2.15, sz: -1.0 },
  { icon: "database", accent: "purple", sx: -3.3, y: 0.95, sz: 2.0 },
  { icon: "cloud", accent: "cyan", sx: 3.2, y: 0.9, sz: 2.3 },
];

type Tier = "high" | "medium" | "low";

type Quality = {
  /** Tope de densidad de píxeles del canvas. */
  maxPixelRatio: number;
  /** Reflejo real del piso (vuelve a dibujar la escena). */
  reflections: boolean;
  /** Resolución del reflejo respecto al canvas. */
  reflectionScale: number;
  /** Vidrio con refracción real; si no, vidrio translúcido simple. */
  transmission: boolean;
  msaa: number;
  shadowMapSize: number;
  particles: number;
  fps: number;
};

const QUALITY: Record<Tier, Quality> = {
  high: { maxPixelRatio: 1.5, reflections: true, reflectionScale: 0.5, transmission: true, msaa: 4, shadowMapSize: 2048, particles: 260, fps: 60 },
  medium: { maxPixelRatio: 1.25, reflections: true, reflectionScale: 0.35, transmission: true, msaa: 2, shadowMapSize: 1024, particles: 180, fps: 60 },
  low: { maxPixelRatio: 1, reflections: false, reflectionScale: 0, transmission: false, msaa: 0, shadowMapSize: 1024, particles: 100, fps: 30 },
};

/**
 * Nivel inicial según el equipo: GPU por software → solo un cuadro estático;
 * pantallas angostas, pocos núcleos o poca memoria → bajo; GPU dedicada → alto;
 * el resto (gráficos integrados) → medio. Después se ajusta según el FPS real.
 */
function detectTier(renderer: THREE.WebGLRenderer, width: number): Tier | "software" {
  const gl = renderer.getContext();
  const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = String(gl.getParameter(debugInfo ? debugInfo.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).toLowerCase();
  if (/swiftshader|llvmpipe|softpipe|software|basic render/.test(gpu)) return "software";

  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  if (width < 768 || cores <= 4 || memory <= 4) return "low";
  if (/nvidia|geforce|rtx|gtx|quadro|radeon rx|radeon pro|apple m\d+ (pro|max|ultra)/.test(gpu)) return "high";
  return "medium";
}

function setupScene(container: HTMLDivElement, canvas: HTMLCanvasElement, theme: TechSceneTheme): (() => void) | undefined {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  } catch {
    return; // Sin WebGL: se conserva el fondo CSS.
  }

  const COLORS = PALETTES[theme];
  const detected = detectTier(renderer, container.clientWidth);
  const software = detected === "software";
  const quality = { ...QUALITY[software ? "low" : detected] };
  // Sin GPU real o con movimiento reducido: un solo cuadro estático.
  const reducedMotion = software || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pixelRatio = Math.min(window.devicePixelRatio, quality.maxPixelRatio);

  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = COLORS.exposure;
  renderer.transmissionResolutionScale = 0.5;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // Todo lo que proyecta sombra está quieto: el mapa de sombras se calcula una sola vez.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.background);
  scene.fog = new THREE.Fog(COLORS.background, 21, 42);

  // Iluminación de entorno (reflejos de estudio en metal y vidrio)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environment = environment;
  scene.environmentIntensity = COLORS.envIntensity;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const cameraBase = new THREE.Vector3(10, 8.5, 10);
  const lookTarget = new THREE.Vector3(0, 1.1, 0);
  camera.position.copy(cameraBase);
  camera.lookAt(lookTarget);

  // Luces: principal con sombras suaves, contraluz de color y luz del procesador
  const keyLight = new THREE.DirectionalLight(0xffffff, COLORS.keyLight);
  keyLight.position.set(5, 11, 7);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
  keyLight.shadow.camera.left = -9;
  keyLight.shadow.camera.right = 9;
  keyLight.shadow.camera.top = 9;
  keyLight.shadow.camera.bottom = -9;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 30;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  keyLight.shadow.radius = 6;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(COLORS.purple, 1.6);
  rimLight.position.set(-7, 5, -5);
  scene.add(rimLight);

  const hubLight = new THREE.PointLight(COLORS.cyan, COLORS.additive ? 5 : 3, 6, 2);
  hubLight.position.set(0, 1.6, 0);
  scene.add(hubLight);

  const glowTexture = createGlowTexture();
  const blending = COLORS.additive ? THREE.AdditiveBlending : THREE.NormalBlending;

  const emissiveMaterial = (color: number, intensity: number) =>
    new THREE.MeshStandardMaterial({
      color: 0x000000,
      emissive: color,
      emissiveIntensity: intensity,
      roughness: 0.4,
    });

  const glowSprite = (color: number, scale: number, opacity: number) => {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTexture, color, transparent: true, opacity, blending, depthWrite: false }),
    );
    sprite.scale.set(scale, scale, 1);
    return sprite;
  };

  // Piso: reflejo real + superficie satinada encima (difumina y desvanece el reflejo)
  let reflector: Reflector | null = null;
  let frameCount = 0;
  if (quality.reflections) {
    reflector = new Reflector(new THREE.CircleGeometry(16, 64), {
      clipBias: 0.003,
      textureWidth: 512,
      textureHeight: 512,
      color: COLORS.reflection,
    });
    reflector.rotation.x = -Math.PI / 2;
    // El reflejo se actualiza un cuadro sí y uno no (el movimiento es lento y no se nota).
    const updateReflection = reflector.onBeforeRender.bind(reflector);
    reflector.onBeforeRender = (...args) => {
      if (frameCount % 2 === 0) updateReflection(...args);
    };
    scene.add(reflector);
  }

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({
      color: COLORS.floor,
      roughness: 0.55,
      metalness: 0.1,
      transparent: !!reflector,
      alphaMap: reflector ? createFloorAlpha() : null,
    }),
  );
  // El alphaMap cubre 32×32 unidades centradas (el resto queda opaco).
  if (reflector && floor.material.alphaMap) {
    const alphaMap = floor.material.alphaMap;
    alphaMap.wrapS = alphaMap.wrapT = THREE.ClampToEdgeWrapping;
    alphaMap.repeat.set(70 / 32, 70 / 32);
    alphaMap.offset.set(-(70 / 32 - 1) / 2, -(70 / 32 - 1) / 2);
  }
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.002;
  floor.receiveShadow = true;
  scene.add(floor);

  const grid = new THREE.GridHelper(60, 60, COLORS.grid, COLORS.grid);
  const gridMaterial = grid.material as THREE.Material;
  gridMaterial.transparent = true;
  gridMaterial.opacity = COLORS.gridOpacity;
  gridMaterial.depthWrite = false;
  grid.position.y = 0.004;
  scene.add(grid);

  // Plataforma central
  const hub = new THREE.Group();
  const platform = new THREE.Mesh(
    new RoundedBoxGeometry(3.2, 0.42, 3.2, 6, 0.12),
    new THREE.MeshPhysicalMaterial({
      color: COLORS.platform,
      metalness: COLORS.platformMetalness,
      roughness: 0.32,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
    }),
  );
  platform.position.y = 0.21;
  platform.castShadow = true;
  platform.receiveShadow = true;
  hub.add(platform);

  // Tiras LED alrededor de la plataforma
  const ledTop = new THREE.Mesh(new RoundedBoxGeometry(3.24, 0.025, 3.24, 4, 0.012), emissiveMaterial(COLORS.cyan, COLORS.emissive));
  ledTop.position.y = 0.34;
  hub.add(ledTop);
  const ledBottom = new THREE.Mesh(new RoundedBoxGeometry(3.22, 0.02, 3.22, 4, 0.01), emissiveMaterial(COLORS.purple, COLORS.emissive * 0.7));
  ledBottom.position.y = 0.06;
  hub.add(ledBottom);

  // Placa de vidrio oscuro donde se asienta el procesador
  const deck = new THREE.Mesh(
    new RoundedBoxGeometry(2.75, 0.04, 2.75, 4, 0.02),
    new THREE.MeshPhysicalMaterial({ color: 0x05070f, metalness: 0.2, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04 }),
  );
  deck.position.y = 0.44;
  deck.receiveShadow = true;
  hub.add(deck);

  // Procesador: sustrato, pines dorados y disipador de aluminio cepillado
  const substrate = new THREE.Mesh(
    new RoundedBoxGeometry(1.7, 0.08, 1.7, 4, 0.03),
    new THREE.MeshPhysicalMaterial({ color: COLORS.substrate, roughness: 0.45, metalness: 0.1, clearcoat: 0.8, clearcoatRoughness: 0.3 }),
  );
  substrate.position.y = 0.5;
  substrate.castShadow = true;
  substrate.receiveShadow = true;
  hub.add(substrate);

  const pinsPerSide = 14;
  const pins = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.05, 0.025, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xe0b45c, metalness: 1, roughness: 0.22 }),
    pinsPerSide * 4,
  );
  const pinMatrix = new THREE.Object3D();
  let pinIndex = 0;
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < pinsPerSide; i++) {
      const along = -0.72 + (i * 1.44) / (pinsPerSide - 1);
      pinMatrix.position.set(along, 0.475, 0.92);
      pinMatrix.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), (side * Math.PI) / 2);
      pinMatrix.rotation.set(0, (side * Math.PI) / 2, 0);
      pinMatrix.updateMatrix();
      pins.setMatrixAt(pinIndex++, pinMatrix.matrix);
    }
  }
  pins.castShadow = true;
  hub.add(pins);

  const brushed = createBrushedTexture();
  const chipMark = createChipMarkTexture();
  const heatSpreaderMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x8f98a8,
    map: brushed,
    metalness: 1,
    roughness: 0.3,
    emissive: COLORS.cyan,
    emissiveMap: chipMark,
    emissiveIntensity: COLORS.emissive * 0.9,
  });
  // Solo la cara superior lleva el grabado; los costados son metal liso.
  const heatSpreaderSide = new THREE.MeshPhysicalMaterial({ color: 0xc4cad3, metalness: 1, roughness: 0.35 });
  const heatSpreader = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.1, 1.25), [
    heatSpreaderSide,
    heatSpreaderSide,
    heatSpreaderMaterial,
    heatSpreaderSide,
    heatSpreaderSide,
    heatSpreaderSide,
  ]);
  heatSpreader.position.y = 0.59;
  heatSpreader.rotation.y = Math.PI / 4;
  heatSpreader.castShadow = true;
  hub.add(heatSpreader);
  substrate.rotation.y = Math.PI / 4;
  pins.rotation.y = Math.PI / 4;

  scene.add(hub);

  // Barras de señal sobre el procesador
  const signal = new THREE.Group();
  const signalBase = place(0, 2.35, -0.4);
  signal.position.copy(signalBase);
  signal.rotation.y = Math.PI / 4;
  const limeMaterial = emissiveMaterial(COLORS.lime, COLORS.emissive * 0.8);
  [0.22, 0.36, 0.5, 0.66].forEach((height, index) => {
    const bar = new THREE.Mesh(new RoundedBoxGeometry(0.13, height, 0.08, 3, 0.025), limeMaterial);
    bar.position.set(-0.3 + index * 0.2, height / 2, 0);
    signal.add(bar);
  });
  scene.add(signal);

  const traceMaterial = (color: number) =>
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: COLORS.emissive * 0.35,
      metalness: 0.6,
      roughness: 0.3,
    });

  const signalStem = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.LineCurve3(place(0, 0.64, -0.4), new THREE.Vector3(signalBase.x, signalBase.y - 0.3, signalBase.z)),
      16,
      0.018,
      8,
    ),
    traceMaterial(COLORS.cyan),
  );
  scene.add(signalStem);

  const viaGeometry = new THREE.CylinderGeometry(0.09, 0.09, 0.03, 24);
  const viaMaterial = new THREE.MeshStandardMaterial({ color: 0xe0b45c, metalness: 1, roughness: 0.25 });
  const addVia = (position: THREE.Vector3) => {
    const via = new THREE.Mesh(viaGeometry, viaMaterial);
    via.position.copy(position).setY(Math.max(position.y, 0.015));
    scene.add(via);
  };

  // Paneles de vidrio flotantes y pistas de circuito
  const glassGeometry = new RoundedBoxGeometry(2.1, 1.5, 0.08, 6, 0.06);
  const rimGeometry = new THREE.TubeGeometry(roundedRectCurve(2.06, 1.46, 0.08), 200, 0.012, 6, true);
  const iconGeometry = new THREE.PlaneGeometry(1, 1);
  const cards: { group: THREE.Group; baseY: number; phase: number }[] = [];
  const glassMaterials: THREE.MeshPhysicalMaterial[] = [];
  /** Vidrio sin refracción (evita el render extra de transmisión). */
  const simplifyGlass = (material: THREE.MeshPhysicalMaterial) => {
    material.transmission = 0;
    material.transparent = true;
    material.opacity = COLORS.additive ? 0.35 : 0.55;
    material.needsUpdate = true;
  };
  const pulses: { heads: THREE.Mesh[]; halo: THREE.Sprite; path: THREE.CurvePath<THREE.Vector3>; offset: number; speed: number }[] = [];
  const pulseGeometry = new THREE.SphereGeometry(1, 16, 16);

  CARDS.forEach((config, index) => {
    const accent = COLORS[config.accent];
    const group = new THREE.Group();

    const glassMaterial = new THREE.MeshPhysicalMaterial({
        color: COLORS.glass,
        metalness: 0,
        roughness: 0.06,
        transmission: 1,
        thickness: 0.35,
        ior: 1.5,
        attenuationColor: new THREE.Color(accent),
        attenuationDistance: COLORS.additive ? 1.6 : 4.5,
        envMapIntensity: 2.2,
        iridescence: 0.25,
        iridescenceIOR: 1.3,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        specularIntensity: 1,
    });
    if (!quality.transmission) simplifyGlass(glassMaterial);
    glassMaterials.push(glassMaterial);
    group.add(new THREE.Mesh(glassGeometry, glassMaterial));

    const rim = new THREE.Mesh(rimGeometry, emissiveMaterial(accent, COLORS.emissive * 0.9));
    group.add(rim);

    const icon = new THREE.Mesh(
      iconGeometry,
      new THREE.MeshBasicMaterial({
        map: createIconTexture(config.icon),
        color: new THREE.Color(accent).multiplyScalar(COLORS.emissive * 0.6),
        transparent: true,
        depthWrite: false,
      }),
    );
    icon.position.z = 0.045;
    group.add(icon);

    group.position.copy(place(config.sx, config.y, config.sz));
    group.rotation.y = Math.PI / 4;
    scene.add(group);
    cards.push({ group, baseY: config.y, phase: index * 1.7 });

    // Pista: sale del hub, corre por el piso y sube hasta el panel
    const side = Math.sign(config.sx);
    const attachX = config.sx - side * 0.5;
    const points = [
      place(side * 1.55, 0.02, 0),
      place(attachX, 0.02, 0),
      place(attachX, 0.02, config.sz),
      place(attachX, config.y - 0.78, config.sz),
    ];
    const path = roundedPolyline(points, 0.35);
    const trace = new THREE.Mesh(new THREE.TubeGeometry(path, 240, 0.026, 8, false), traceMaterial(accent));
    trace.castShadow = true;
    scene.add(trace);
    addVia(points[0]);
    addVia(points[2]);

    // Pulso de luz con estela
    const heads = [0.07, 0.055, 0.04, 0.028].map((size, i) => {
      const head = new THREE.Mesh(pulseGeometry, emissiveMaterial(accent, COLORS.emissive * (2.2 - i * 0.45)));
      head.scale.setScalar(size);
      scene.add(head);
      return head;
    });
    const halo = glowSprite(accent, 0.9, COLORS.additive ? 0.55 : 0.3);
    scene.add(halo);
    pulses.push({ heads, halo, path, offset: index * 0.27, speed: 0.2 + index * 0.03 });
  });

  // Partículas de polvo en suspensión
  const particleCount = quality.particles;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleSpeeds = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 24;
    particlePositions[i * 3 + 1] = Math.random() * 7;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 24;
    particleSpeeds[i] = 0.05 + Math.random() * 0.18;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({
      size: 0.06,
      map: glowTexture,
      color: COLORS.particles,
      transparent: true,
      opacity: COLORS.particleOpacity,
      blending,
      depthWrite: false,
    }),
  );
  scene.add(particles);

  // Posprocesado: render HDR con MSAA → bloom → tone mapping y espacio de color
  const renderTarget = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: quality.msaa });
  const composer = new EffectComposer(renderer, renderTarget);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), COLORS.bloom.strength, COLORS.bloom.radius, COLORS.bloom.threshold);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // Encuadre responsivo: en escritorio la escena se desplaza a la derecha
  // (columna visual del encabezado); en móvil queda centrada en la parte baja.
  const resize = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    const aspect = width / height;
    const desktop = width >= 1024;
    renderer.setSize(width, height, false);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(width, height);
    camera.aspect = aspect;
    camera.zoom = desktop ? Math.min(0.88, aspect / 2.5) : Math.min(1, aspect / 1.6);
    camera.setViewOffset(width, height, desktop ? -width * 0.24 : 0, desktop ? 0 : -height * 0.3, width, height);
    camera.updateProjectionMatrix();
    reflector
      ?.getRenderTarget()
      .setSize(Math.round(width * pixelRatio * quality.reflectionScale), Math.round(height * pixelRatio * quality.reflectionScale));
  };

  // Ajuste automático: si el equipo no sostiene el FPS objetivo, se baja la
  // calidad un paso a la vez (nunca se sube, para no oscilar).
  const degradeSteps: (() => boolean)[] = [
    () => {
      if (pixelRatio <= 1) return false;
      pixelRatio = Math.max(1, pixelRatio - 0.25);
      renderer.setPixelRatio(pixelRatio);
      resize();
      return true;
    },
    () => {
      if (!reflector?.visible) return false;
      reflector.visible = false;
      floor.material.transparent = false;
      floor.material.alphaMap?.dispose();
      floor.material.alphaMap = null;
      floor.material.needsUpdate = true;
      return true;
    },
    () => {
      if (!quality.transmission) return false;
      quality.transmission = false;
      glassMaterials.forEach(simplifyGlass);
      return true;
    },
    () => {
      if (quality.fps <= 30) return false;
      quality.fps = 30;
      return true;
    },
  ];
  const degrade = () => degradeSteps.some((step) => step());

  const monitor = { frames: 0, total: 0, warmup: 30 };
  const trackFrame = (interval: number) => {
    // Ignora los primeros cuadros (compilación) y las pausas largas.
    if (monitor.warmup > 0) return void monitor.warmup--;
    if (interval > 250) return;
    monitor.frames++;
    monitor.total += interval;
    if (monitor.frames < 90) return;
    const average = monitor.total / monitor.frames;
    monitor.frames = monitor.total = 0;
    if (average > (1000 / quality.fps) * 1.25 && degrade()) monitor.warmup = 30;
  };

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointerMove = (event: PointerEvent) => {
    pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
  };

  let last = performance.now();
  let elapsed = 0;
  const tmp = new THREE.Vector3();

  const render = () => {
    const now = performance.now();
    const interval = now - last;
    // Tope de FPS: en pantallas de 120/144 Hz no se dibujan cuadros de más.
    if (running && interval < 1000 / quality.fps - 2) return;
    const delta = Math.min(interval / 1000, 0.05);
    last = now;
    elapsed += delta;
    frameCount++;
    if (running) trackFrame(interval);

    pointer.x += (pointer.tx - pointer.x) * 0.04;
    pointer.y += (pointer.ty - pointer.y) * 0.04;
    camera.position.copy(cameraBase).addScaledVector(RIGHT, pointer.x * 0.9);
    camera.position.y = cameraBase.y - pointer.y * 0.6;
    camera.lookAt(lookTarget);

    for (const card of cards) {
      card.group.position.y = card.baseY + Math.sin(elapsed * 0.8 + card.phase) * 0.1;
      card.group.rotation.x = Math.sin(elapsed * 0.6 + card.phase) * 0.04;
    }

    signal.position.y = signalBase.y + Math.sin(elapsed * 1.1) * 0.06;
    const breathe = 0.85 + Math.sin(elapsed * 1.6) * 0.15;
    heatSpreaderMaterial.emissiveIntensity = COLORS.emissive * 0.9 * breathe;
    hubLight.intensity = (COLORS.additive ? 5 : 3) * breathe;

    for (const pulse of pulses) {
      const t = (elapsed * pulse.speed + pulse.offset) % 1;
      const fade = Math.sin(t * Math.PI);
      pulse.heads.forEach((head, i) => {
        head.position.copy(pulse.path.getPointAt(Math.max(t - i * 0.012, 0), tmp));
        head.visible = fade > 0.05;
      });
      pulse.halo.position.copy(pulse.heads[0].position);
      pulse.halo.material.opacity = fade * (COLORS.additive ? 0.55 : 0.3);
    }

    // Escritura directa sobre el Float32Array (sin getY/setY por partícula).
    for (let i = 0; i < particleCount; i++) {
      const index = i * 3 + 1;
      const y = particlePositions[index] + particleSpeeds[i] * delta;
      particlePositions[index] = y > 7 ? 0 : y;
    }
    particleGeometry.attributes.position.needsUpdate = true;

    composer.render(delta);
  };

  let running = false;
  let ready = false;
  let destroyed = false;
  let inView = true;
  const updateLoop = () => {
    const shouldRun = ready && !reducedMotion && inView && document.visibilityState === "visible";
    if (shouldRun === running) return;
    running = shouldRun;
    last = performance.now();
    monitor.warmup = Math.max(monitor.warmup, 10);
    renderer.setAnimationLoop(shouldRun ? render : null);
  };

  const resizeObserver = new ResizeObserver(() => {
    resize();
    if (ready && !running) render();
  });
  resizeObserver.observe(container);

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateLoop();
  });
  intersectionObserver.observe(container);

  document.addEventListener("visibilitychange", updateLoop);
  if (!reducedMotion) window.addEventListener("pointermove", onPointerMove, { passive: true });

  // Compila los shaders en paralelo (sin congelar la página) antes del primer cuadro.
  resize();
  renderer
    .compileAsync(scene, camera)
    .catch(() => undefined)
    .then(() => {
      if (destroyed) return;
      ready = true;
      elapsed = 2; // cuadro inicial con elementos ya distribuidos
      render();
      canvas.style.opacity = "1"; // aparece con transición tras el primer cuadro
      updateLoop();
    });

  return () => {
    destroyed = true;
    renderer.setAnimationLoop(null);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    document.removeEventListener("visibilitychange", updateLoop);
    window.removeEventListener("pointermove", onPointerMove);

    const disposed = new Set<{ dispose: () => void }>();
    scene.traverse((object) => {
      if (object === reflector) return;
      const mesh = object as THREE.Mesh;
      if (mesh.geometry) disposed.add(mesh.geometry);
      const materials = mesh.material ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : [];
      for (const material of materials) {
        disposed.add(material);
        const textured = material as THREE.MeshStandardMaterial;
        for (const map of [textured.map, textured.emissiveMap, textured.alphaMap]) if (map) disposed.add(map);
      }
    });
    disposed.forEach((item) => item.dispose());
    reflector?.dispose();
    environment.dispose();
    composer.dispose();
    renderTarget.dispose();
    renderer.dispose();
  };
}

export function TechScene({ theme = "dark" }: { theme?: TechSceneTheme }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    // La escena se arma cuando el navegador está libre, para no competir con
    // la carga inicial de la página (texto, botones, hidratación).
    let teardown: (() => void) | undefined;
    let cancelled = false;
    const start = () => {
      if (!cancelled) teardown = setupScene(container, canvas, theme);
    };
    const idle = "requestIdleCallback" in window ? window.requestIdleCallback(start, { timeout: 1500 }) : undefined;
    const timer = idle === undefined ? window.setTimeout(start, 300) : undefined;

    return () => {
      cancelled = true;
      if (idle !== undefined) window.cancelIdleCallback(idle);
      if (timer !== undefined) window.clearTimeout(timer);
      teardown?.();
    };
  }, [theme]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 [mask-image:linear-gradient(to_bottom,black_75%,transparent)]"
    >
      <canvas ref={canvasRef} className="block size-full opacity-0 transition-opacity duration-1000" />
    </div>
  );
}
