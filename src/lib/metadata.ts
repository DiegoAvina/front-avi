import type { Metadata } from "next";
import { siteConfig } from "./site-config";

type PageMetadataInput = {
  title: string;
  description: string;
  /** Ruta absoluta desde la raíz, p. ej. `/servicios/ciberseguridad`. */
  path: string;
  /** Evita la indexación (p. ej. documentos en borrador). */
  noIndex?: boolean;
};

/**
 * Metadata consistente por página: título, descripción, canonical y Open Graph.
 * El título se completa con el nombre de marca mediante la plantilla del layout raíz.
 */
export function buildMetadata({ title, description, path, noIndex = false }: PageMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} · ${siteConfig.brandName}`,
      description,
      url: path,
      type: "website",
      locale: siteConfig.locale,
      siteName: siteConfig.brandName,
    },
    ...(noIndex && { robots: { index: false, follow: true } }),
  };
}
