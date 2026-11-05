import type { Metadata } from "next";
import { siteConfig } from "./site-config";
import type { Seo } from "@/types/content";

type PageMetadataInput = {
  title: string;
  description: string;
  /** Ruta absoluta desde la raíz, p. ej. `/servicios/ciberseguridad`. */
  path: string;
  /** Evita la indexación (p. ej. documentos en borrador). */
  noIndex?: boolean;
  /** SEO administrado en el panel; tiene prioridad sobre título y descripción. */
  seo?: Seo | null;
};

/**
 * Metadata consistente por página: título, descripción, canonical y Open Graph.
 * El título se completa con el nombre de marca mediante la plantilla del layout raíz.
 */
export function buildMetadata({ title: baseTitle, description: baseDescription, path, noIndex = false, seo }: PageMetadataInput): Metadata {
  const title = seo?.title?.trim() || baseTitle;
  const description = seo?.description?.trim() || baseDescription;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      locale: siteConfig.locale,
    },
    ...(noIndex && { robots: { index: false, follow: true } }),
  };
}
