import type { Service } from "@/types/content";

export const services: Service[] = [
  {
    slug: "desarrollo-software",
    name: "Desarrollo de software a medida",
    summary:
      "Sistemas diseñados alrededor de tu operación, no al revés. Desde herramientas internas hasta plataformas empresariales completas.",
    group: "software",
    icon: "code",
  },
  {
    slug: "desarrollo-web",
    name: "Desarrollo web",
    summary:
      "Sitios y aplicaciones web rápidos, seguros y optimizados para buscadores, pensados para generar oportunidades comerciales.",
    group: "software",
    icon: "globe",
  },
  {
    slug: "aplicaciones-moviles",
    name: "Aplicaciones móviles",
    summary:
      "Apps para iOS y Android que acercan tus procesos a equipos en campo, clientes y proveedores.",
    group: "software",
    icon: "smartphone",
  },
  {
    slug: "ecommerce",
    name: "Comercio electrónico",
    summary:
      "Tiendas en línea integradas con tu inventario, facturación y logística para vender sin fricción.",
    group: "software",
    icon: "shopping-cart",
  },
  {
    slug: "inteligencia-artificial",
    name: "Inteligencia artificial aplicada",
    summary:
      "Asistentes, clasificación de documentos y análisis predictivo aplicados a problemas concretos de tu negocio.",
    group: "automation_ai",
    icon: "brain",
  },
  {
    slug: "infraestructura",
    name: "Infraestructura y redes",
    summary:
      "Servidores, nube, redes y respaldos administrados para que tu operación no se detenga.",
    group: "infrastructure",
    icon: "server",
  },
  {
    slug: "ciberseguridad",
    name: "Ciberseguridad",
    summary:
      "Evaluación de riesgos, control de accesos y protección de la información crítica de tu empresa.",
    group: "infrastructure",
    icon: "shield",
  },
  {
    slug: "soporte-it",
    name: "Soporte y mantenimiento IT",
    summary:
      "Atención técnica continua, monitoreo y mantenimiento preventivo con tiempos de respuesta definidos.",
    group: "infrastructure",
    icon: "life-buoy",
  },
];

export function getServiceHref(slug: string): string {
  return `/servicios/${slug}`;
}
