"use client";

import { useEffect, useState } from "react";

type Remaining = { days: number; hours: number; minutes: number; seconds: number };

const UNITS: { key: keyof Remaining; label: string }[] = [
  { key: "days", label: "Días" },
  { key: "hours", label: "Horas" },
  { key: "minutes", label: "Minutos" },
  { key: "seconds", label: "Segundos" },
];

function remainingUntil(target: number): Remaining | null {
  const diff = target - Date.now();
  if (diff <= 0) return null;

  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3_600),
    minutes: Math.floor((totalSeconds % 3_600) / 60),
    seconds: totalSeconds % 60,
  };
}

/**
 * Cuenta regresiva hasta `until` (ISO 8601). Se calcula solo en el cliente
 * para no generar diferencias de hidratación; al llegar a cero desaparece.
 */
export function Countdown({ until }: { until: string }) {
  const [remaining, setRemaining] = useState<Remaining | null>(null);

  useEffect(() => {
    const target = new Date(until).getTime();
    if (Number.isNaN(target)) return;

    const tick = () => setRemaining(remainingUntil(target));
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [until]);

  if (!remaining) return null;

  return (
    <dl className="mt-10 grid grid-cols-4 gap-2 sm:gap-4" aria-label="Tiempo restante">
      {UNITS.map(({ key, label }) => (
        <div
          key={key}
          className="flex flex-col-reverse rounded-xl border border-border bg-card/70 px-2 py-4 backdrop-blur sm:px-4 sm:py-5"
        >
          <dt className="mt-1 text-[0.6875rem] font-semibold tracking-[0.14em] text-body uppercase sm:text-xs">{label}</dt>
          <dd className="font-heading text-3xl font-extrabold tabular-nums text-foreground sm:text-5xl">
            {String(remaining[key]).padStart(2, "0")}
          </dd>
        </div>
      ))}
    </dl>
  );
}
