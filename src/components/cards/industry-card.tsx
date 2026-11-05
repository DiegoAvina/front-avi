import { Icon } from "@/components/shared/icon";
import type { Industry } from "@/types/content";
import { cn } from "@/lib/utils";

type IndustryCardProps = {
  industry: Industry;
  className?: string;
};

export function IndustryCard({ industry, className }: IndustryCardProps) {
  return (
    <article className={cn("flex h-full flex-col border-t-2 border-secondary pt-6", className)}>
      <Icon name={industry.icon} className="size-7 text-secondary" />
      <h3 className="mt-4 text-lg font-bold">{industry.name}</h3>
      <p className="mt-2 leading-relaxed text-body">{industry.summary}</p>
      <p className="mt-5 text-xs font-semibold tracking-[0.08em] text-foreground/70 uppercase">Retos frecuentes</p>
      <ul className="mt-2 space-y-1.5">
        {industry.challenges.map((challenge) => (
          <li key={challenge} className="flex items-center gap-2 text-sm text-foreground">
            <span aria-hidden="true" className="size-1 rounded-full bg-highlight" />
            {challenge}
          </li>
        ))}
      </ul>
    </article>
  );
}
