import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import type { NavLink } from "@/types/content";
import { cn } from "@/lib/utils";
import { Breadcrumbs } from "./breadcrumbs";

type HeroAction = { label: string; href: string };

type PageHeroProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: Pick<NavLink, "label" | "href">[];
  primaryAction?: HeroAction;
  secondaryAction?: HeroAction;
  /** Elemento junto al título (badge de estado, etc.). */
  meta?: React.ReactNode;
  /** Columna derecha opcional (visual o resumen). */
  aside?: React.ReactNode;
  /** Fondo decorativo que reemplaza la retícula (p. ej. la escena 3D). */
  background?: React.ReactNode;
  className?: string;
};

/** Encabezado de páginas internas con un único h1. */
export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  primaryAction,
  secondaryAction,
  meta,
  aside,
  background,
  className,
}: PageHeroProps) {
  return (
    <section
      aria-labelledby="page-title"
      className={cn("relative overflow-hidden border-b border-border", background && "dark:bg-[#060a1f]", className)}
    >
      {background ?? (
        <div aria-hidden="true" className="bg-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
      )}
      <Container className={cn("relative py-14 sm:py-20", aside && "grid items-center gap-12 lg:grid-cols-12")}>
        <div className={cn(aside ? "lg:col-span-6" : "max-w-3xl")}>
          {breadcrumbs && (
            <div className="mb-8">
              <Breadcrumbs items={breadcrumbs} />
            </div>
          )}
          {eyebrow && <p className={cn("eyebrow mb-4", background && "dark:text-[#b8f23a]")}>{eyebrow}</p>}
          {meta && <div className="mb-4">{meta}</div>}
          <h1 id="page-title" className="type-h1">
            {title}
          </h1>
          {description && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-body">{description}</p>}
          {(primaryAction || secondaryAction) && (
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {primaryAction && (
                <Button asChild size="lg" className={cn(background && "dark:shadow-[0_0_24px_rgb(79_216_240/0.35)]")}>
                  <Link href={primaryAction.href}>
                    {primaryAction.label}
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              )}
              {secondaryAction && (
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className={cn(
                    background &&
                      "dark:border-[#8b5cf6]/70 dark:bg-transparent dark:hover:border-[#a78bfa] dark:hover:bg-[#8b5cf6]/15",
                  )}
                >
                  <Link href={secondaryAction.href}>{secondaryAction.label}</Link>
                </Button>
              )}
            </div>
          )}
        </div>
        {aside && <div className="lg:col-span-6">{aside}</div>}
      </Container>
    </section>
  );
}
