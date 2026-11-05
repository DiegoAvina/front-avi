/**
 * Configuración técnica del sitio (no administrable).
 *
 * Los datos corporativos (marca, contacto, redes, aviso de privacidad, SEO
 * global) se administran en el panel de Laravel y se leen con
 * `getSiteSettings()` de `src/lib/content.ts`.
 */

function optional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export const siteConfig = {
  url: (optional(process.env.NEXT_PUBLIC_SITE_URL) ?? "http://localhost:3000").replace(/\/$/, ""),
  locale: "es_MX",
  /** Solo se usa mientras el nombre de marca no se capture en el panel. */
  fallbackBrandName: optional(process.env.NEXT_PUBLIC_BRAND_NAME) ?? "BRAND_NAME",
  defaultDescription:
    "Desarrollo de software, automatización de procesos y soluciones IT para empresas en México.",
} as const;
