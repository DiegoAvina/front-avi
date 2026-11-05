import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { NavLink } from "@/types/content";

type BreadcrumbsProps = {
  /** Rutas intermedias; "Inicio" se agrega automáticamente. La última es la página actual. */
  items: Pick<NavLink, "label" | "href">[];
};

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  const trail = [{ label: "Inicio", href: "/" }, ...items];

  return (
    <nav aria-label="Ruta de navegación">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-body">
        {trail.map((item, index) => {
          const isCurrent = index === trail.length - 1;
          return (
            <li key={item.href} className="flex items-center gap-1">
              {index > 0 && <ChevronRight className="size-3.5 text-body/60" aria-hidden="true" />}
              {isCurrent ? (
                <span aria-current="page" className="font-medium text-foreground">
                  {item.label}
                </span>
              ) : (
                <Link href={item.href} className="rounded-sm hover:text-secondary hover:underline">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
