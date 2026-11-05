import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { IconBadge } from "@/components/shared/icon";
import { getSolutionHref } from "@/data/solutions";
import type { Solution } from "@/types/content";

type SolutionCardProps = {
  solution: Solution;
};

export function SolutionCard({ solution }: SolutionCardProps) {
  return (
    <article className="group relative flex h-full flex-col rounded-xl border border-border bg-surface p-7 transition-shadow hover:shadow-lg hover:shadow-primary/5 sm:p-8">
      <IconBadge name={solution.icon} size="lg" />
      <h2 className="mt-6 text-xl font-bold">{solution.name}</h2>
      <p className="mt-1 font-medium text-foreground/80">{solution.headline}</p>
      <p className="mt-4 leading-relaxed text-body">{solution.summary}</p>
      <p className="mt-6 text-xs font-semibold tracking-[0.08em] text-foreground/70 uppercase">Señales frecuentes</p>
      <ul className="mt-3 space-y-2">
        {solution.signals.slice(0, 2).map((signal) => (
          <li key={signal} className="flex gap-2 text-sm leading-relaxed text-body">
            <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-highlight" />
            {signal}
          </li>
        ))}
      </ul>
      <Link
        href={getSolutionHref(solution.slug)}
        className="mt-auto inline-flex items-center gap-1.5 pt-8 text-sm font-semibold text-secondary after:absolute after:inset-0 after:rounded-xl"
      >
        Conocer la solución<span className="sr-only">: {solution.name}</span>
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </Link>
    </article>
  );
}
