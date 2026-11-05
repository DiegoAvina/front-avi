/** Rutas públicas del contenido. */

export function getProductHref(slug: string): string {
  return `/productos/${slug}`;
}

export function getDemoHref(slug: string): string {
  return `/solicitar-demo?producto=${encodeURIComponent(slug)}`;
}

export function getServiceHref(slug: string): string {
  return `/servicios/${slug}`;
}

export function getQuoteHref(serviceSlug: string): string {
  return `/solicitar-cotizacion?servicio=${encodeURIComponent(serviceSlug)}`;
}

export function getSolutionHref(slug: string): string {
  return `/soluciones/${slug}`;
}
