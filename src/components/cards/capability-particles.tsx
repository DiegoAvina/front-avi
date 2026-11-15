"use client";

import { useEffect, useRef } from "react";

/**
 * Partículas temáticas para las tarjetas de capacidades. Se activan al pasar
 * el cursor (o al enfocar la tarjeta con teclado) y el estilo y los colores
 * cambian según lo que representa cada tarjeta:
 * - `code`: símbolos de código que suben (azul/cian).
 * - `ai`: destellos que titilan y se conectan como una red (morado).
 * - `infra`: paquetes de datos que suben por carriles (verde).
 *
 * Canvas 2D ligero: solo anima mientras la tarjeta está activa o quedan
 * partículas vivas, y no hace nada con `prefers-reduced-motion`.
 */
export type ParticleTheme = "code" | "ai" | "infra";

type ThemeConfig = {
  colors: string[];
  /** Opacidad máxima: más baja donde las partículas cruzan el texto. */
  opacity: number;
  /** Partículas por segundo mientras la tarjeta está activa. */
  rate: number;
  life: [number, number];
  size: [number, number];
  speed: [number, number];
};

const THEMES: Record<ParticleTheme, ThemeConfig> = {
  code: { colors: ["#176b9b", "#36a9e1", "#0ea5e9", "#4fd8f0"], opacity: 0.55, rate: 14, life: [1.4, 2.4], size: [10, 14], speed: [28, 55] },
  ai: { colors: ["#7c3aed", "#8b5cf6", "#a78bfa", "#c084fc"], opacity: 0.9, rate: 22, life: [1.2, 2.2], size: [2.5, 5], speed: [10, 30] },
  infra: { colors: ["#059669", "#10b981", "#34d399", "#65a30d"], opacity: 0.8, rate: 20, life: [1.2, 2], size: [3, 5], speed: [45, 85] },
};

const GLYPHS = ["</>", "{ }", "01", "10", "=>", ";", "( )", "#"];
const MAX_PARTICLES = 90;
const LANE = 18; // separación de carriles para los paquetes de infraestructura

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  glyph: string;
  phase: number;
};

const random = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)];

export function CapabilityParticles({ theme }: { theme: ParticleTheme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const card = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !card || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const config = THEMES[theme];
    const particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let active = false;
    let frame = 0;
    let last = 0;
    let spawnDebt = 0;
    let lastTrail = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      width = card.clientWidth;
      height = card.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (x: number, y: number, spread = 0) => {
      if (particles.length >= MAX_PARTICLES) return;
      const maxLife = random(...config.life);
      const speed = random(...config.speed);
      const angle = spread ? random(0, Math.PI * 2) : -Math.PI / 2 + random(-0.35, 0.35);
      particles.push({
        x: theme === "infra" && !spread ? Math.round(x / LANE) * LANE : x,
        y,
        vx: theme === "infra" && !spread ? 0 : Math.cos(angle) * speed * (spread ? 1.2 : 0.35),
        vy: Math.sin(angle) * speed,
        life: maxLife,
        maxLife,
        size: random(...config.size),
        color: pick(config.colors),
        glyph: pick(GLYPHS),
        phase: random(0, Math.PI * 2),
      });
    };

    const draw = (p: Particle, alpha: number, time: number) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;

      if (theme === "code") {
        ctx.font = `600 ${p.size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.fillText(p.glyph, p.x, p.y);
      } else if (theme === "ai") {
        // Destello de 4 puntas que titila
        const r = p.size * (0.75 + Math.sin(time * 6 + p.phase) * 0.35);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - r * 2);
        ctx.quadraticCurveTo(p.x, p.y, p.x + r * 2, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + r * 2);
        ctx.quadraticCurveTo(p.x, p.y, p.x - r * 2, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - r * 2);
        ctx.fill();
      } else {
        // Paquete de datos con estela
        ctx.globalAlpha = alpha * 0.35;
        ctx.fillRect(p.x - 0.5, p.y, 1, p.size * 5);
        ctx.globalAlpha = alpha;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const time = now / 1000;

      if (active) {
        spawnDebt += config.rate * dt;
        while (spawnDebt >= 1) {
          spawnDebt -= 1;
          spawn(random(8, width - 8), height + 6);
        }
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0 || p.y < -20) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.98;
        if (theme !== "infra") p.vy -= 6 * dt; // flotan hacia arriba
      }

      // Red neuronal: líneas entre destellos cercanos
      if (theme === "ai") {
        ctx.lineWidth = 0.6;
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const a = particles[i];
            const b = particles[j];
            const distance = Math.hypot(a.x - b.x, a.y - b.y);
            if (distance > 70) continue;
            ctx.globalAlpha = (1 - distance / 70) * 0.35 * Math.min(a.life, b.life, 1);
            ctx.strokeStyle = a.color;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (const p of particles) {
        const fadeIn = Math.min(1, (p.maxLife - p.life) / 0.25);
        const fadeOut = Math.min(1, p.life / 0.5);
        draw(p, fadeIn * fadeOut * config.opacity, time);
      }
      ctx.globalAlpha = 1;

      frame = active || particles.length ? requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const burst = (x: number, y: number, count = 12) => {
      for (let i = 0; i < count; i++) spawn(x, y, 1);
      start();
    };

    const localPoint = (event: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    const onEnter = (event: PointerEvent) => {
      active = true;
      resize();
      const { x, y } = localPoint(event);
      burst(x, y);
    };
    const onMove = (event: PointerEvent) => {
      if (!active || event.timeStamp - lastTrail < 45) return;
      lastTrail = event.timeStamp;
      const { x, y } = localPoint(event);
      spawn(x, y, 1);
    };
    const onLeave = () => {
      active = false;
    };
    const onFocusIn = () => {
      active = true;
      resize();
      burst(width / 2, height / 2, 16);
    };
    const onFocusOut = (event: FocusEvent) => {
      if (!card.contains(event.relatedTarget as Node | null)) active = false;
    };

    card.addEventListener("pointerenter", onEnter);
    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerleave", onLeave);
    card.addEventListener("focusin", onFocusIn);
    card.addEventListener("focusout", onFocusOut);

    return () => {
      cancelAnimationFrame(frame);
      card.removeEventListener("pointerenter", onEnter);
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", onLeave);
      card.removeEventListener("focusin", onFocusIn);
      card.removeEventListener("focusout", onFocusOut);
    };
  }, [theme]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full rounded-xl" />;
}
