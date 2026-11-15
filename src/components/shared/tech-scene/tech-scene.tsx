"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";

/**
 * Escena 3D decorativa para encabezados (modo claro y oscuro): plataforma central "AI",
 * tarjetas de vidrio con íconos, conexiones con pulsos de luz, retícula y
 * partículas. Es puramente decorativa (aria-hidden) y:
 * - se pausa cuando sale de pantalla o la pestaña está oculta;
 * - respeta `prefers-reduced-motion` (dibuja un solo cuadro estático);
 * - si WebGL no está disponible, queda el fondo CSS.
 */

export type TechSceneTheme = "light" | "dark";

type Palette = {
  fog: number;
  cyan: number;
  purple: number;
  lime: number;
  panel: number;
  panelEmissive: number;
  panelOpacity: number;
  chip: number;
  chipEmissive: number;
  chipText: string;
  grid: number;
  gridSub: number;
  gridOpacity: number;
  ambient: number;
  keyLight: number;
  /** Multiplicador de la opacidad de brillos y halos. */
  glow: number;
  /** Mezcla aditiva (brilla sobre oscuro); sobre fondo claro se usa la normal. */
  additive: boolean;
  particles: number;
  particleOpacity: number;
  dotCore: number | null;
};

/**
 * Oscuro: neón sobre azul marino. Claro: tarjetas blancas tipo vidrio, trazos
 * en azul/morado de marca y chip azul marino, pensado para el fondo #f4f7fa.
 */
const PALETTES: Record<TechSceneTheme, Palette> = {
  dark: {
    fog: 0x070b22,
    cyan: 0x4fd8f0,
    purple: 0x8b5cf6,
    lime: 0xb8f23a,
    panel: 0x1a2a6e,
    panelEmissive: 0x0c1747,
    panelOpacity: 0.72,
    chip: 0x0e1d4d,
    chipEmissive: 0x12306b,
    chipText: "#eafcff",
    grid: 0x2a3a8c,
    gridSub: 0x18225a,
    gridOpacity: 0.4,
    ambient: 0.7,
    keyLight: 40,
    glow: 1,
    additive: true,
    particles: 0xa9dcff,
    particleOpacity: 0.75,
    dotCore: 0xffffff,
  },
  light: {
    fog: 0xf4f7fa,
    cyan: 0x1a9bd7,
    purple: 0x7c3aed,
    lime: 0x65a30d,
    panel: 0xffffff,
    panelEmissive: 0xe3edf7,
    panelOpacity: 0.88,
    chip: 0x102a43,
    chipEmissive: 0x0b1f33,
    chipText: "#ffffff",
    grid: 0xb3c4d6,
    gridSub: 0xd6e1ec,
    gridOpacity: 0.75,
    ambient: 1.8,
    keyLight: 12,
    glow: 0.5,
    additive: false,
    particles: 0x36a9e1,
    particleOpacity: 0.45,
    dotCore: null,
  },
};

/** Ejes de pantalla en el plano del piso (la cámara mira en diagonal). */
const RIGHT = new THREE.Vector3(1, 0, -1).normalize();
const FRONT = new THREE.Vector3(1, 0, 1).normalize();

function place(sx: number, y: number, sz: number) {
  return new THREE.Vector3().addScaledVector(RIGHT, sx).addScaledVector(FRONT, sz).setY(y);
}

function hex(color: number) {
  return `#${color.toString(16).padStart(6, "0")}`;
}

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createGlowTexture() {
  return canvasTexture(128, (ctx, s) => {
    const gradient = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.25, "rgba(255,255,255,0.45)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, s, s);
  });
}

type IconKind = "code" | "database" | "chart" | "cloud";

function createIconTexture(kind: IconKind, color: string) {
  return canvasTexture(256, (ctx) => {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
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

function createChipTexture(palette: Palette) {
  return canvasTexture(256, (ctx, s) => {
    const cyan = hex(palette.cyan);
    ctx.shadowColor = cyan;
    ctx.shadowBlur = 16;
    ctx.strokeStyle = cyan;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(36, 36, s - 72, s - 72, 22);
    ctx.stroke();
    ctx.fillStyle = palette.chipText;
    ctx.font = "800 104px Manrope, Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("AI", s / 2, s / 2 + 6);
  });
}

function roundedShape(width: number, height: number, radius: number) {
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
  return shape;
}

function shapeOutline(shape: THREE.Shape) {
  return shape.getPoints(8).flatMap((point) => [point.x, point.y, 0]);
}

function slab(shape: THREE.Shape, depth: number) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geometry.center();
  return geometry;
}

const CARDS: { icon: IconKind; accent: "cyan" | "purple"; sx: number; y: number; sz: number }[] = [
  { icon: "code", accent: "cyan", sx: -3.4, y: 2.35, sz: -1.3 },
  { icon: "chart", accent: "purple", sx: 3.5, y: 2.15, sz: -1.0 },
  { icon: "database", accent: "purple", sx: -3.3, y: 0.95, sz: 2.0 },
  { icon: "cloud", accent: "cyan", sx: 3.2, y: 0.9, sz: 2.3 },
];

export function TechScene({ theme = "dark" }: { theme?: TechSceneTheme }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // Sin WebGL: se conserva el fondo CSS.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const COLORS = PALETTES[theme];
    const blending = COLORS.additive ? THREE.AdditiveBlending : THREE.NormalBlending;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(COLORS.fog, 15, 36);

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const cameraBase = new THREE.Vector3(10, 8.5, 10);
    const lookTarget = new THREE.Vector3(0, 1.1, 0);
    camera.position.copy(cameraBase);
    camera.lookAt(lookTarget);

    // Luces
    scene.add(new THREE.AmbientLight(COLORS.additive ? 0x8fa8ff : 0xffffff, COLORS.ambient));
    const keyLight = new THREE.PointLight(COLORS.cyan, COLORS.keyLight, 14, 2);
    keyLight.position.set(0, 3.2, 0);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(COLORS.purple, 1.4);
    rimLight.position.set(-6, 5, -4);
    scene.add(rimLight);

    const glowTexture = createGlowTexture();
    const lineMaterials: LineMaterial[] = [];

    const lineMaterial = (color: number, width: number, opacity = 1) => {
      const material = new LineMaterial({ color, linewidth: width, transparent: true, opacity, depthWrite: false });
      lineMaterials.push(material);
      return material;
    };

    const line = (positions: number[], material: LineMaterial) => {
      const geometry = new LineGeometry();
      geometry.setPositions(positions);
      const result = new Line2(geometry, material);
      result.computeLineDistances();
      return result;
    };

    const glowSprite = (color: number, scale: number, opacity: number) => {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTexture,
          color,
          transparent: true,
          opacity: opacity * COLORS.glow,
          blending,
          depthWrite: false,
        }),
      );
      sprite.scale.set(scale, scale, 1);
      return sprite;
    };

    const floorGlow = (color: number, size: number, opacity: number, position: THREE.Vector3) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(size, size),
        new THREE.MeshBasicMaterial({
          map: glowTexture,
          color,
          transparent: true,
          opacity: opacity * COLORS.glow,
          blending,
          depthWrite: false,
        }),
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.copy(position);
      return mesh;
    };

    // Retícula del piso
    const grid = new THREE.GridHelper(80, 80, COLORS.grid, COLORS.gridSub);
    const gridMaterial = grid.material as THREE.Material;
    gridMaterial.transparent = true;
    gridMaterial.opacity = COLORS.gridOpacity;
    gridMaterial.depthWrite = false;
    scene.add(grid);
    scene.add(floorGlow(COLORS.cyan, 12, 0.22, new THREE.Vector3(0, 0.01, 0)));
    scene.add(floorGlow(COLORS.purple, 16, 0.18, place(-4, 0.02, 1)));

    const panelMaterial = new THREE.MeshStandardMaterial({
      color: COLORS.panel,
      emissive: COLORS.panelEmissive,
      roughness: 0.25,
      metalness: 0.4,
      transparent: true,
      opacity: COLORS.panelOpacity,
    });

    // Plataforma central + chip "AI"
    const hub = new THREE.Group();
    const platformShape = roundedShape(3.1, 3.1, 0.38);
    const platform = new THREE.Mesh(slab(platformShape, 0.42), panelMaterial);
    platform.rotation.x = -Math.PI / 2;
    platform.position.y = 0.26;
    hub.add(platform);

    const platformTop = line(shapeOutline(platformShape), lineMaterial(COLORS.cyan, 1.6, 0.85));
    platformTop.rotation.x = -Math.PI / 2;
    platformTop.position.y = 0.5;
    hub.add(platformTop);
    const platformBottom = line(shapeOutline(platformShape), lineMaterial(COLORS.purple, 1.2, 0.5));
    platformBottom.rotation.x = -Math.PI / 2;
    platformBottom.position.y = 0.03;
    hub.add(platformBottom);

    const chipShape = roundedShape(1.5, 1.5, 0.22);
    const chip = new THREE.Mesh(
      slab(chipShape, 0.2),
      new THREE.MeshStandardMaterial({ color: COLORS.chip, emissive: COLORS.chipEmissive, roughness: 0.3, metalness: 0.5 }),
    );
    chip.rotation.x = -Math.PI / 2;
    chip.position.y = 0.62;
    hub.add(chip);

    const chipMaterial = new THREE.MeshBasicMaterial({
      map: createChipTexture(COLORS),
      transparent: true,
      blending,
      depthWrite: false,
    });
    const chipFace = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), chipMaterial);
    chipFace.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
    chipFace.position.y = 0.74;
    hub.add(chipFace);

    const hubGlow = glowSprite(COLORS.cyan, 4.5, 0.35);
    hubGlow.position.y = 0.9;
    hub.add(hubGlow);
    scene.add(hub);

    // Barras de señal sobre el chip
    const signal = new THREE.Group();
    const signalBase = place(0, 2.35, -0.4);
    signal.position.copy(signalBase);
    signal.rotation.y = Math.PI / 4;
    const limeMaterial = new THREE.MeshBasicMaterial({ color: COLORS.lime });
    [0.22, 0.36, 0.5, 0.66].forEach((height, index) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.13, height, 0.06), limeMaterial);
      bar.position.set(-0.3 + index * 0.2, height / 2, 0);
      signal.add(bar);
    });
    const signalGlow = glowSprite(COLORS.lime, 1.8, 0.25);
    signalGlow.position.y = 0.35;
    signal.add(signalGlow);
    scene.add(signal);

    const signalStem = place(0, 0.74, -0.4);
    scene.add(
      line(
        [signalStem.x, signalStem.y, signalStem.z, signalBase.x, signalBase.y - 0.35, signalBase.z],
        lineMaterial(COLORS.cyan, 1.4, 0.8),
      ),
    );

    const dots: THREE.Sprite[] = [];
    const addDot = (position: THREE.Vector3, color: number) => {
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshBasicMaterial({ color: COLORS.dotCore ?? color }));
      core.position.copy(position);
      scene.add(core);
      const halo = glowSprite(color, 0.55, 0.9);
      halo.position.copy(position);
      scene.add(halo);
      dots.push(halo);
    };
    addDot(new THREE.Vector3(signalBase.x, signalBase.y - 0.35, signalBase.z), COLORS.cyan);

    // Tarjetas flotantes y conexiones
    const cardShape = roundedShape(2, 1.5, 0.18);
    const cardGeometry = slab(cardShape, 0.1);
    const cards: { group: THREE.Group; baseY: number; phase: number }[] = [];
    const pulses: { sprite: THREE.Sprite; path: THREE.CurvePath<THREE.Vector3>; offset: number; speed: number }[] = [];

    CARDS.forEach((config, index) => {
      const accent = COLORS[config.accent];
      const group = new THREE.Group();
      group.add(new THREE.Mesh(cardGeometry, panelMaterial));

      const front = line(shapeOutline(cardShape), lineMaterial(accent, 1.6, 0.95));
      front.position.z = 0.08;
      group.add(front);
      const back = line(shapeOutline(cardShape), lineMaterial(accent, 1, 0.3));
      back.position.z = -0.08;
      group.add(back);

      const icon = new THREE.Mesh(
        new THREE.PlaneGeometry(1.05, 1.05),
        new THREE.MeshBasicMaterial({
          map: createIconTexture(config.icon, hex(accent)),
          transparent: true,
          blending,
          depthWrite: false,
        }),
      );
      icon.position.z = 0.09;
      group.add(icon);

      const glow = glowSprite(accent, 3.6, 0.22);
      glow.position.z = -0.3;
      group.add(glow);

      group.position.copy(place(config.sx, config.y, config.sz));
      group.rotation.y = Math.PI / 4;
      scene.add(group);
      cards.push({ group, baseY: config.y, phase: index * 1.7 });

      // Traza tipo circuito: sale del hub, corre por el piso y sube a la tarjeta
      const side = Math.sign(config.sx);
      const attachX = config.sx - side * 0.5;
      const points = [
        place(side * 1.1, 0.22, 0),
        place(attachX, 0.22, 0),
        place(attachX, 0.22, config.sz),
        place(attachX, config.y - 0.82, config.sz),
      ];
      scene.add(line(points.flatMap((point) => point.toArray()), lineMaterial(accent, 1.5, 0.75)));
      addDot(points[1], accent);
      addDot(points[3], accent);

      const path = new THREE.CurvePath<THREE.Vector3>();
      for (let i = 0; i < points.length - 1; i++) path.add(new THREE.LineCurve3(points[i], points[i + 1]));
      const sprite = glowSprite(accent, 0.7, 1);
      scene.add(sprite);
      pulses.push({ sprite, path, offset: index * 0.27, speed: 0.22 + index * 0.03 });
    });

    // Partículas
    const particleCount = 320;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSpeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 28;
      particlePositions[i * 3 + 1] = Math.random() * 8;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 28;
      particleSpeeds[i] = 0.08 + Math.random() * 0.25;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        size: 0.08,
        map: glowTexture,
        color: COLORS.particles,
        transparent: true,
        opacity: COLORS.particleOpacity,
        blending,
        depthWrite: false,
      }),
    );
    scene.add(particles);

    // Encuadre responsivo: en escritorio la escena se desplaza a la derecha
    // (columna visual del encabezado); en móvil queda centrada en la parte baja.
    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      const aspect = width / height;
      const desktop = width >= 1024;
      renderer.setSize(width, height, false);
      camera.aspect = aspect;
      camera.zoom = desktop ? Math.min(0.88, aspect / 2.5) : Math.min(1, aspect / 1.6);
      camera.setViewOffset(width, height, desktop ? -width * 0.24 : 0, desktop ? 0 : -height * 0.3, width, height);
      camera.updateProjectionMatrix();
      for (const material of lineMaterials) material.resolution.set(width, height);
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
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsed += delta;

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
      hubGlow.material.opacity = (0.3 + Math.sin(elapsed * 1.6) * 0.08) * COLORS.glow;
      chipMaterial.opacity = 0.85 + Math.sin(elapsed * 1.6) * 0.15;
      dots.forEach((dot, index) => {
        dot.material.opacity = (0.65 + Math.sin(elapsed * 2 + index) * 0.3) * COLORS.glow;
      });

      for (const pulse of pulses) {
        const t = (elapsed * pulse.speed + pulse.offset) % 1;
        pulse.sprite.position.copy(pulse.path.getPointAt(t, tmp));
        pulse.sprite.material.opacity = Math.sin(t * Math.PI) * Math.max(COLORS.glow, 0.8);
      }

      // Escritura directa sobre el Float32Array (sin getY/setY por partícula).
      for (let i = 0; i < particleCount; i++) {
        const index = i * 3 + 1;
        const y = particlePositions[index] + particleSpeeds[i] * delta;
        particlePositions[index] = y > 8 ? 0 : y;
      }
      particleGeometry.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    let running = false;
    let inView = true;
    const updateLoop = () => {
      const shouldRun = !reducedMotion && inView && document.visibilityState === "visible";
      if (shouldRun === running) return;
      running = shouldRun;
      last = performance.now();
      renderer.setAnimationLoop(shouldRun ? render : null);
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (!running) render();
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateLoop();
    });
    intersectionObserver.observe(container);

    resize();
    elapsed = 2; // cuadro inicial con elementos ya distribuidos
    render();
    canvas.style.opacity = "1"; // aparece con transición tras el primer cuadro
    updateLoop();

    document.addEventListener("visibilitychange", updateLoop);
    if (!reducedMotion) window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", updateLoop);
      window.removeEventListener("pointermove", onPointerMove);

      const disposed = new Set<{ dispose: () => void }>();
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) disposed.add(mesh.geometry);
        const materials = mesh.material ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : [];
        for (const material of materials) {
          disposed.add(material);
          const map = (material as THREE.MeshBasicMaterial).map;
          if (map) disposed.add(map);
        }
      });
      disposed.forEach((item) => item.dispose());
      renderer.dispose();
    };
  }, [theme]);

  return (
    <div ref={containerRef} aria-hidden="true" className="absolute inset-0">
      <canvas ref={canvasRef} className="block size-full opacity-0 transition-opacity duration-1000" />
    </div>
  );
}
