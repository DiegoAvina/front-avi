/**
 * Etiquetas de caché del contenido. Deben coincidir con las que envía
 * Laravel (`ContentObserver::tagsFor()` y la configuración del sitio).
 */
export const CACHE_TAGS = ["products", "services", "solutions", "industries", "articles", "categories", "settings"] as const;

export type CacheTag = (typeof CACHE_TAGS)[number];
