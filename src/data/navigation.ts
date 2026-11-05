import type { NavItem, NavLink } from "@/types/content";
import { products, getProductHref } from "./products";
import { services, getServiceHref } from "./services";
import { solutions, getSolutionHref } from "./solutions";

export const solutionLinks: NavLink[] = solutions.map((solution) => ({
  label: solution.name,
  href: getSolutionHref(solution.slug),
  description: solution.headline,
}));

export const serviceLinks: NavLink[] = services.map((service) => ({
  label: service.name,
  href: getServiceHref(service.slug),
}));

export const productLinks: NavLink[] = products.map((product) => ({
  label: product.name,
  href: getProductHref(product.slug),
}));

export const mainNavigation: NavItem[] = [
  { label: "Soluciones", href: "/soluciones", children: solutionLinks },
  { label: "Servicios IT", href: "/servicios", children: serviceLinks },
  { label: "Productos", href: "/productos" },
  { label: "Industrias", href: "/industrias" },
  { label: "Nosotros", href: "/nosotros" },
  { label: "Recursos", href: "/recursos" },
];

export const companyLinks: NavLink[] = [
  { label: "Nosotros", href: "/nosotros" },
  { label: "Industrias", href: "/industrias" },
  { label: "Recursos", href: "/recursos" },
  { label: "Contacto", href: "/contacto" },
];

export const commercialLinks: NavLink[] = [
  { label: "Solicitar cotización", href: "/solicitar-cotizacion" },
  { label: "Solicitar demostración", href: "/solicitar-demo" },
  { label: "Agendar diagnóstico", href: "/agendar-diagnostico" },
];

export const legalLinks: NavLink[] = [{ label: "Aviso de privacidad", href: "/aviso-de-privacidad" }];
