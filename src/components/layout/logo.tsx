import Link from "next/link";
import { getSiteSettings } from "@/lib/content";
import { cn } from "@/lib/utils";

type LogoProps = {
  tone?: "default" | "inverse";
  className?: string;
};

/**
 * Logotipo: si se cargó uno en el panel se usa esa imagen; si no, el isotipo
 * provisional con el nombre de marca configurado.
 */
export async function Logo({ tone = "default", className }: LogoProps) {
  const inverse = tone === "inverse";
  const { brandName, logoUrl } = await getSiteSettings();

  return (
    <Link
      href="/"
      aria-label={`${brandName}, ir al inicio`}
      className={cn("inline-flex min-h-11 items-center gap-2.5 rounded-md", className)}
    >
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- imagen administrada en el panel (dominio del backend)
        <img src={logoUrl} alt="" className="h-8 w-auto shrink-0" />
      ) : (
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="8" className={inverse ? "fill-white" : "fill-primary"} />
        <path d="M9 21.5 15 10l3 5.5" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={inverse ? "stroke-primary" : "stroke-white"} />
        <path d="m17 21.5 3-5.5 3 5.5" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="stroke-highlight" />
      </svg>
      )}
      <span className={cn("font-heading text-lg font-extrabold tracking-tight", inverse ? "text-white" : "text-foreground")}>
        {brandName}
      </span>
    </Link>
  );
}
