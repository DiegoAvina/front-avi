import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { IconBadge } from "@/components/shared/icon";
import { getServiceHref } from "@/data/services";
import type { Service } from "@/types/content";
import { cn } from "@/lib/utils";

type ServiceCardProps = {
  service: Service;
  tone?: "default" | "inverse";
  className?: string;
};

/** Celda compacta de servicio, pensada para retículas con bordes compartidos. */
export function ServiceCard({ service, tone = "default", className }: ServiceCardProps) {
  const inverse = tone === "inverse";

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col p-6 transition-colors sm:p-7",
        inverse ? "hover:bg-white/[0.04]" : "hover:bg-muted/50",
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <IconBadge name={service.icon} tone={inverse ? "inverse" : "default"} />
        <ArrowUpRight
          className={cn(
            "size-5 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
            inverse ? "text-white/40 group-hover:text-highlight" : "text-body/50 group-hover:text-secondary",
          )}
          aria-hidden="true"
        />
      </div>
      <h3 className={cn("mt-5 text-base font-bold", inverse && "text-white")}>
        <Link href={getServiceHref(service.slug)} className="after:absolute after:inset-0">
          {service.name}
        </Link>
      </h3>
      <p className={cn("mt-2 text-sm leading-relaxed", inverse ? "text-white/70" : "text-body")}>{service.summary}</p>
    </article>
  );
}
