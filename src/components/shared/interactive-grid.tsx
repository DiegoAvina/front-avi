"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Fondo de retícula interactivo y reutilizable. Se coloca como primer hijo de
 * un contenedor con `relative overflow-hidden` y reacciona al puntero sobre
 * ese contenedor:
 * - un brillo que sigue al cursor con suavizado,
 * - las líneas de la retícula se iluminan alrededor del cursor,
 * - la retícula se desplaza levemente en sentido contrario (parallax).
 *
 * Al salir el puntero, el brillo regresa a su posición de reposo. Todo se
 * actualiza con variables CSS dentro de requestAnimationFrame (sin renders de
 * React) y la animación se detiene sola al llegar al destino. Con
 * `prefers-reduced-motion` queda estático en la posición de reposo.
 *
 * @example
 * <div className="relative overflow-hidden rounded-2xl bg-primary">
 *   <InteractiveGrid tone="dark" />
 *   <div className="relative">…contenido…</div>
 * </div>
 */

type InteractiveGridProps = {
  /** `dark` para fondos oscuros (líneas claras) y `light` para fondos claros. */
  tone?: "light" | "dark";
  /** Tamaño de cada celda en px. */
  cellSize?: number;
  /** Desplazamiento máximo de la retícula en px. */
  parallax?: number;
  /** Posición de reposo del brillo, en fracción del contenedor (0–1). */
  rest?: { x: number; y: number };
  /** Diámetro del brillo en px. */
  glowSize?: number;
  /** Radio del área donde se iluminan las líneas, en px. */
  spotlight?: number;
  className?: string;
};

const TONES = {
  dark: { line: "rgb(255 255 255 / 0.06)", lit: "rgb(79 216 240 / 0.5)", glow: "rgb(54 169 225 / 0.3)" },
  light: { line: "rgb(16 42 67 / 0.05)", lit: "rgb(23 107 155 / 0.35)", glow: "rgb(54 169 225 / 0.18)" },
} as const;

const EASE = 0.12;

function gridImage(color: string) {
  return `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`;
}

export function InteractiveGrid({
  tone = "dark",
  cellSize = 48,
  parallax = 12,
  rest = { x: 0.88, y: 0.15 },
  glowSize = 360,
  spotlight = 180,
  className,
}: InteractiveGridProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { x: restX, y: restY } = rest;

  useEffect(() => {
    const root = rootRef.current;
    const host = root?.parentElement;
    if (!root || !host) return;

    const restPoint = () => ({ x: host.clientWidth * restX, y: host.clientHeight * restY });
    const current = { ...restPoint(), active: 0 };
    const target = { ...current };
    let frame = 0;

    const apply = () => {
      const width = host.clientWidth || 1;
      const height = host.clientHeight || 1;
      root.style.setProperty("--mx", `${current.x}px`);
      root.style.setProperty("--my", `${current.y}px`);
      root.style.setProperty("--gx", `${(0.5 - current.x / width) * parallax}px`);
      root.style.setProperty("--gy", `${(0.5 - current.y / height) * parallax}px`);
      root.style.setProperty("--active", current.active.toFixed(3));
    };

    apply();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tick = () => {
      current.x += (target.x - current.x) * EASE;
      current.y += (target.y - current.y) * EASE;
      current.active += (target.active - current.active) * EASE;
      apply();
      const settled =
        Math.abs(target.x - current.x) < 0.5 &&
        Math.abs(target.y - current.y) < 0.5 &&
        Math.abs(target.active - current.active) < 0.005;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      target.x = event.clientX - rect.left;
      target.y = event.clientY - rect.top;
      target.active = 1;
      start();
    };

    const onLeave = () => {
      Object.assign(target, restPoint(), { active: 0 });
      start();
    };

    // Mantiene la posición de reposo correcta si cambia el tamaño.
    const resizeObserver = new ResizeObserver(() => {
      if (target.active) return;
      Object.assign(target, restPoint());
      Object.assign(current, restPoint());
      apply();
    });

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    resizeObserver.observe(host);

    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      resizeObserver.disconnect();
    };
  }, [restX, restY, parallax]);

  const colors = TONES[tone];
  // La capa de la retícula está desplazada (inset negativo + parallax): se compensa para centrar la luz en el cursor.
  const spotlightMask = `radial-gradient(${spotlight}px circle at calc(var(--mx, 0px) + ${parallax}px - var(--gx, 0px)) calc(var(--my, 0px) + ${parallax}px - var(--gy, 0px)), black, transparent)`;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      {/* Retícula (base + líneas iluminadas) con parallax */}
      <div
        className="absolute will-change-transform"
        style={{
          inset: -parallax,
          transform: "translate3d(var(--gx, 0px), var(--gy, 0px), 0)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{ backgroundImage: gridImage(colors.line), backgroundSize: `${cellSize}px ${cellSize}px` }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: gridImage(colors.lit),
            backgroundSize: `${cellSize}px ${cellSize}px`,
            opacity: "var(--active, 0)",
            maskImage: spotlightMask,
            WebkitMaskImage: spotlightMask,
          }}
        />
      </div>

      {/* Brillo que sigue al puntero */}
      <div
        className="absolute top-0 left-0 rounded-full will-change-transform"
        style={{
          width: glowSize,
          height: glowSize,
          background: `radial-gradient(closest-side, ${colors.glow}, transparent)`,
          transform: `translate3d(calc(var(--mx, 0px) - ${glowSize / 2}px), calc(var(--my, 0px) - ${glowSize / 2}px), 0)`,
        }}
      />
    </div>
  );
}
