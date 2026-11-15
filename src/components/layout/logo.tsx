import Link from "next/link";
import { getSiteSettings } from "@/lib/content";
import { cn } from "@/lib/utils";

type LogoProps = {
  tone?: "default" | "inverse";
  className?: string;
};

/**
 * Logotipo: si se cargó uno en el panel se usa esa imagen; si no, un punto
 * cian seguido del nombre de marca configurado.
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
        <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-[#4fd8f0] shadow-[0_0_10px_rgb(79_216_240/0.6)]" />
      )}
      <span className={cn("font-heading text-lg font-extrabold tracking-tight", inverse ? "text-white" : "text-foreground")}>
        {brandName}
      </span>
    </Link>
  );
}
