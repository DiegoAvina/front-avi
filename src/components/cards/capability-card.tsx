import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { IconBadge } from "@/components/shared/icon";
import type { Capability } from "@/types/content";
import { cn } from "@/lib/utils";
import { CapabilityParticles, type ParticleTheme } from "./capability-particles";

/** Tema de partículas y color de borde al pasar el cursor, según el ícono de la capacidad. */
const PARTICLES: Record<string, { theme: ParticleTheme; hover: string }> = {
  code: { theme: "code", hover: "hover:border-[#36a9e1]/60 focus-within:border-[#36a9e1]/60" },
  workflow: { theme: "ai", hover: "hover:border-[#8b5cf6]/70 focus-within:border-[#8b5cf6]/70" },
  server: { theme: "infra", hover: "hover:border-[#10b981]/60 focus-within:border-[#10b981]/60" },
};

type CapabilityCardProps = {
  capability: Capability;
  /** Variante destacada con fondo oscuro. */
  emphasis?: boolean;
  className?: string;
};

export function CapabilityCard({ capability, emphasis = false, className }: CapabilityCardProps) {
  const particles = PARTICLES[capability.icon] ?? PARTICLES.code;

  return (
    <article
      className={cn(
        "group relative isolate flex h-full flex-col rounded-xl border p-7 transition-[box-shadow,border-color] duration-300 hover:shadow-lg hover:shadow-primary/5 sm:p-8",
        emphasis ? "bg-grid-dark border-primary bg-primary" : "border-border bg-surface",
        particles.hover,
        className,
      )}
    >
      <CapabilityParticles theme={particles.theme} />
      <IconBadge name={capability.icon} size="lg" tone={emphasis ? "inverse" : "default"} />
      <h3 className={cn("mt-6 text-xl font-bold", emphasis && "text-white")}>{capability.title}</h3>
      <p className={cn("mt-3 leading-relaxed", emphasis ? "text-white/75" : "text-body")}>{capability.description}</p>

      <ul className="mt-6 space-y-2.5">
        {capability.items.map((item) => (
          <li key={item} className={cn("flex items-start gap-2.5 text-[0.9375rem]", emphasis ? "text-white/90" : "text-foreground")}>
            <Check className={cn("mt-0.5 size-4 shrink-0", emphasis ? "text-highlight" : "text-secondary")} aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>

      <Link
        href={capability.href}
        className={cn(
          "mt-auto inline-flex items-center gap-1.5 pt-8 text-sm font-semibold after:absolute after:inset-0 after:rounded-xl",
          emphasis ? "text-white" : "text-secondary",
        )}
      >
        Conocer más<span className="sr-only"> sobre {capability.title}</span>
        <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
      </Link>
    </article>
  );
}
