import { Icon } from "@/components/shared/icon";
import type { ProcessStage } from "@/types/content";
import { cn } from "@/lib/utils";

type ProcessStepProps = {
  stage: ProcessStage;
  isLast?: boolean;
  className?: string;
};

/**
 * Etapa de la metodología. En móvil se apila con una línea vertical;
 * en escritorio, la línea conectora es horizontal.
 */
export function ProcessStep({ stage, isLast = false, className }: ProcessStepProps) {
  return (
    <div className={cn("relative flex gap-5 lg:flex-col lg:gap-0", className)}>
      <div className="relative flex flex-col items-center lg:flex-row">
        <span className="relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-secondary shadow-sm">
          <Icon name={stage.icon} className="size-5" />
        </span>
        {!isLast && (
          <span
            aria-hidden="true"
            className="absolute top-12 bottom-0 left-1/2 w-px -translate-x-1/2 bg-border lg:top-1/2 lg:right-0 lg:bottom-auto lg:left-12 lg:h-px lg:w-auto lg:translate-x-0"
          />
        )}
      </div>

      <div className="pb-10 lg:pt-6 lg:pr-6 lg:pb-0">
        <p className="font-heading text-sm font-bold text-secondary">
          <span className="sr-only">Etapa </span>
          {String(stage.step).padStart(2, "0")}
        </p>
        <h3 className="mt-1 text-lg font-bold">{stage.title}</h3>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-body">{stage.description}</p>
        <p className="mt-3 inline-flex rounded-md bg-muted px-2.5 py-1 text-xs font-semibold text-foreground">
          {stage.deliverable}
        </p>
      </div>
    </div>
  );
}
