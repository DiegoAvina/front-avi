import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  /** Nivel semántico del título. Las secciones usan h2; el hero de cada página usa h1. */
  as?: "h1" | "h2" | "h3";
  /** Para fondos oscuros. */
  tone?: "default" | "inverse";
  id?: string;
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  as: Heading = "h2",
  tone = "default",
  id,
  className,
}: SectionHeadingProps) {
  const inverse = tone === "inverse";

  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <p className={cn("eyebrow mb-3", inverse && "text-highlight")}>{eyebrow}</p>}
      <Heading id={id} className={cn("type-h2", inverse && "text-white")}>
        {title}
      </Heading>
      {description && (
        <p className={cn("mt-4 text-lg leading-relaxed", inverse ? "text-white/75" : "text-body")}>{description}</p>
      )}
    </div>
  );
}
