import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { IconBadge } from "@/components/shared/icon";
import type { BusinessProblem } from "@/types/content";

type ProblemCardProps = {
  problem: BusinessProblem;
};

/** Fila problema → solución. Dos mitades para hacer explícita la relación. */
export function ProblemCard({ problem }: ProblemCardProps) {
  return (
    <article className="group relative grid overflow-hidden rounded-xl border border-border bg-surface md:grid-cols-2">
      <div className="p-6 sm:p-7">
        <div className="flex items-center gap-3">
          <IconBadge name={problem.icon} />
          <h3 className="text-lg font-bold">{problem.problem}</h3>
        </div>
        <p className="mt-4 leading-relaxed text-body">{problem.symptom}</p>
      </div>

      <div className="relative border-t border-border bg-muted/60 p-6 sm:p-7 md:border-t-0 md:border-l">
        <p className="text-xs font-semibold tracking-[0.08em] text-secondary uppercase">Cómo lo resolvemos</p>
        <p className="mt-3 leading-relaxed font-medium text-foreground">{problem.solution}</p>
        <Link
          href={problem.href}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-secondary after:absolute after:inset-0"
        >
          Ver solución<span className="sr-only"> para {problem.problem.toLowerCase()}</span>
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
