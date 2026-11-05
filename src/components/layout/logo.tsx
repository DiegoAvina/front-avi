import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

type LogoProps = {
  tone?: "default" | "inverse";
  className?: string;
};

/**
 * Logotipo provisional: isotipo geométrico + nombre configurable.
 * Se reemplazará por el logotipo definitivo cuando exista la identidad de marca.
 */
export function Logo({ tone = "default", className }: LogoProps) {
  const inverse = tone === "inverse";

  return (
    <Link
      href="/"
      aria-label={`${siteConfig.brandName}, ir al inicio`}
      className={cn("inline-flex min-h-11 items-center gap-2.5 rounded-md", className)}
    >
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="8" className={inverse ? "fill-white" : "fill-primary"} />
        <path d="M9 21.5 15 10l3 5.5" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={inverse ? "stroke-primary" : "stroke-white"} />
        <path d="m17 21.5 3-5.5 3 5.5" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="stroke-highlight" />
      </svg>
      <span className={cn("font-heading text-lg font-extrabold tracking-tight", inverse ? "text-white" : "text-foreground")}>
        {siteConfig.brandName}
      </span>
    </Link>
  );
}
