import { Check } from "lucide-react";
import { Container } from "@/components/layout/container";
import type { Highlight } from "@/types/content";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";

type ContentSectionProps = {
  id: string;
  eyebrow?: string;
  title: string;
  description?: string;
  tone?: "default" | "surface";
  children: React.ReactNode;
};

/** Sección estándar de páginas internas: encabezado + contenido. */
export function ContentSection({ id, eyebrow, title, description, tone = "default", children }: ContentSectionProps) {
  return (
    <section
      aria-labelledby={id}
      className={cn("py-16 sm:py-20", tone === "surface" && "border-y border-border bg-surface")}
    >
      <Container>
        <SectionHeading id={id} eyebrow={eyebrow} title={title} description={description} />
        <div className="mt-10">{children}</div>
      </Container>
    </section>
  );
}

type HighlightGridProps = {
  items: Highlight[];
  /** Numera los elementos (útil para pasos de un enfoque). */
  numbered?: boolean;
  columns?: 2 | 4;
};

export function HighlightGrid({ items, numbered = false, columns = 2 }: HighlightGridProps) {
  const ListTag = numbered ? "ol" : "ul";
  return (
    <ListTag className={cn("grid gap-4 sm:grid-cols-2", columns === 4 && "lg:grid-cols-4")}>
      {items.map((item, index) => (
        <li key={item.title} className="rounded-xl border border-border bg-surface p-6">
          {numbered && (
            <span className="font-heading text-sm font-bold text-secondary" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
          )}
          <h3 className={cn("text-lg font-bold", numbered && "mt-2")}>{item.title}</h3>
          <p className="mt-2 leading-relaxed text-body">{item.description}</p>
        </li>
      ))}
    </ListTag>
  );
}

type CheckListProps = {
  items: string[];
  columns?: 1 | 2;
  className?: string;
};

export function CheckList({ items, columns = 1, className }: CheckListProps) {
  return (
    <ul className={cn("grid gap-3", columns === 2 && "sm:grid-cols-2", className)}>
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3 text-foreground">
          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-secondary">
            <Check className="size-3.5" aria-hidden="true" />
          </span>
          <span className="leading-relaxed">{item}</span>
        </li>
      ))}
    </ul>
  );
}
