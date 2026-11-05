import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Las pruebas E2E corren contra una base sembrada con el contenido inicial
 * de Laravel (`backend/database/seeders/data/*.json`), así que las rutas de
 * detalle se derivan de esos mismos archivos.
 */
const seedDir = join(__dirname, "..", "..", "backend", "database", "seeders", "data");
const slugs = (name: string): string[] =>
  (JSON.parse(readFileSync(join(seedDir, `${name}.json`), "utf8")) as { slug: string }[]).map((item) => item.slug);

export const seededSlugs = {
  products: slugs("products"),
  services: slugs("services"),
  solutions: slugs("solutions"),
};

/** Todas las rutas públicas que exige el alcance del sitio. */
export const publicRoutes = [
  "/",
  "/soluciones",
  ...seededSlugs.solutions.map((slug) => `/soluciones/${slug}`),
  "/productos",
  ...seededSlugs.products.map((slug) => `/productos/${slug}`),
  "/servicios",
  ...seededSlugs.services.map((slug) => `/servicios/${slug}`),
  "/industrias",
  "/nosotros",
  "/recursos",
  "/contacto",
  "/solicitar-cotizacion",
  "/solicitar-demo",
  "/agendar-diagnostico",
  "/aviso-de-privacidad",
];

/** Subpáginas que el brief enumera explícitamente. */
export const requiredBriefRoutes = [
  "/soluciones/automatizacion",
  "/soluciones/digitalizacion",
  "/soluciones/integraciones",
  "/soluciones/inteligencia-empresarial",
  "/servicios/desarrollo-software",
  "/servicios/desarrollo-web",
  "/servicios/aplicaciones-moviles",
  "/servicios/ecommerce",
  "/servicios/infraestructura",
  "/servicios/inteligencia-artificial",
  "/servicios/ciberseguridad",
  "/servicios/soporte-it",
];
