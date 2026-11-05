import { products } from "../src/data/products";
import { services } from "../src/data/services";
import { solutions } from "../src/data/solutions";

/** Todas las rutas públicas que exige el alcance del sitio. */
export const publicRoutes = [
  "/",
  "/soluciones",
  ...solutions.map((solution) => `/soluciones/${solution.slug}`),
  "/productos",
  ...products.map((product) => `/productos/${product.slug}`),
  "/servicios",
  ...services.map((service) => `/servicios/${service.slug}`),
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
