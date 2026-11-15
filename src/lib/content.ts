import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Option } from "@/features/leads/options";
import type { Industry, NavItem, NavLink, Product, Service, Solution } from "@/types/content";
import {
  type Article,
  fetchArticle,
  fetchArticles,
  fetchIndustries,
  fetchProduct,
  fetchProducts,
  fetchPublicSettings,
  fetchService,
  fetchServices,
  fetchSolution,
  fetchSolutions,
} from "./api/content";
import { getProductHref, getServiceHref, getSolutionHref } from "./routes";
import { siteConfig } from "./site-config";

/**
 * Capa de datos de las páginas: todo el contenido viene de la API de Laravel.
 *
 * Cada función se cachea con `'use cache'` y se etiqueta con `cacheTag`.
 * Laravel invalida las etiquetas al publicar o editar (webhook firmado a
 * `/api/revalidate`); `cacheLife('hours')` es una red de seguridad por si el
 * webhook no está configurado. Las etiquetas coinciden con
 * `ContentObserver::tagsFor()` del backend.
 */

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return fetchProducts();
}

export async function getProduct(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return fetchProduct(slug);
}

export async function getServices(): Promise<Service[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("services");
  return fetchServices();
}

export async function getService(slug: string): Promise<Service | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("services");
  return fetchService(slug);
}

export async function getSolutions(): Promise<Solution[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("solutions");
  return fetchSolutions();
}

export async function getSolution(slug: string): Promise<Solution | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("solutions");
  return fetchSolution(slug);
}

export async function getIndustries(): Promise<Industry[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("industries");
  return fetchIndustries();
}

export async function getArticles(): Promise<Article[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  return fetchArticles();
}

export async function getArticle(slug: string): Promise<Article | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  return fetchArticle(slug);
}

/** Productos o servicios relacionados, en el orden recibido. */
export async function getProductsBySlugs(slugs: string[]): Promise<Product[]> {
  const products = await getProducts();
  return slugs.map((slug) => products.find((product) => product.slug === slug)).filter((product): product is Product => Boolean(product));
}

export async function getServicesBySlugs(slugs: string[]): Promise<Service[]> {
  const services = await getServices();
  return slugs.map((slug) => services.find((service) => service.slug === slug)).filter((service): service is Service => Boolean(service));
}

/* ─── Configuración pública del sitio ─── */

/** Modo del sitio elegido en el panel (`App\Enums\SiteMode`). */
export const SITE_MODES = ["live", "coming_soon", "maintenance", "temporarily_closed"] as const;

export type SiteMode = (typeof SITE_MODES)[number];

export type SiteStatus = {
  mode: SiteMode;
  message?: string;
  /** Fecha ISO 8601 de lanzamiento o regreso estimado. */
  until?: string;
};

/** Un valor desconocido o ausente se trata como sitio en línea. */
export function toSiteMode(value: string | null | undefined): SiteMode {
  return SITE_MODES.find((mode) => mode === value) ?? "live";
}

export type SiteSettings = {
  status: SiteStatus;
  brandName: string;
  description: string;
  logoUrl?: string;
  footerText?: string;
  contact: { email?: string; phone?: string; whatsapp?: string; city?: string; address?: string };
  social: { linkedin?: string; facebook?: string; instagram?: string; youtube?: string };
  legal: { name?: string; address?: string; privacyEmail?: string; lastUpdated?: string };
  seo: { title?: string; description?: string; image?: string };
};

const present = (value: string | null | undefined): string | undefined => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

/**
 * Datos corporativos administrados en el panel. Un dato no capturado queda
 * `undefined` y la interfaz lo omite (no se inventan teléfonos ni direcciones).
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");

  const s = await fetchPublicSettings();

  return {
    status: {
      mode: toSiteMode(s.site_mode),
      message: present(s.site_mode_message),
      until: present(s.site_mode_until),
    },
    brandName: present(s.brand_name) ?? siteConfig.fallbackBrandName,
    description: present(s.brand_description) ?? siteConfig.defaultDescription,
    logoUrl: present(s.brand_logo),
    footerText: present(s.footer_text),
    contact: {
      email: present(s.contact_email),
      phone: present(s.contact_phone),
      whatsapp: present(s.whatsapp_number),
      city: present(s.contact_city),
      address: present(s.address),
    },
    social: {
      linkedin: present(s.social_linkedin),
      facebook: present(s.social_facebook),
      instagram: present(s.social_instagram),
      youtube: present(s.social_youtube),
    },
    legal: {
      name: present(s.legal_name),
      address: present(s.legal_address),
      privacyEmail: present(s.privacy_email),
      lastUpdated: present(s.privacy_last_updated),
    },
    seo: {
      title: present(s.seo_title),
      description: present(s.seo_description),
      image: present(s.seo_image),
    },
  };
}

/** Enlace de WhatsApp con mensaje prellenado, o `undefined` si no hay número. */
export function whatsappHref(number: string | undefined, message: string): string | undefined {
  const digits = number?.replace(/\D/g, "");
  if (!digits) return undefined;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/* ─── Navegación ─── */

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

export type SiteNavigation = {
  main: NavItem[];
  solutions: NavLink[];
  services: NavLink[];
  products: NavLink[];
};

export async function getNavigation(): Promise<SiteNavigation> {
  const [solutions, services, products] = await Promise.all([getSolutions(), getServices(), getProducts()]);

  const solutionLinks = solutions.map((solution) => ({
    label: solution.name,
    href: getSolutionHref(solution.slug),
    description: solution.headline,
  }));
  const serviceLinks = services.map((service) => ({ label: service.name, href: getServiceHref(service.slug) }));
  const productLinks = products.map((product) => ({ label: product.name, href: getProductHref(product.slug) }));

  return {
    main: [
      { label: "Soluciones", href: "/soluciones", children: solutionLinks },
      { label: "Servicios IT", href: "/servicios", children: serviceLinks },
      { label: "Productos", href: "/productos" },
      { label: "Industrias", href: "/industrias" },
      { label: "Nosotros", href: "/nosotros" },
      { label: "Recursos", href: "/recursos" },
    ],
    solutions: solutionLinks,
    services: serviceLinks,
    products: productLinks,
  };
}

/* ─── Opciones de los formularios ─── */

export const UNDEFINED_OPTION_VALUE = "no-definido";

export type FormCatalog = {
  services: Option[];
  products: Option[];
  diagnosticTopics: Option[];
};

/**
 * Opciones de catálogo de los formularios, desde la API. Laravel vuelve a
 * validar que el valor elegido exista y esté publicado.
 */
export async function getFormCatalog(): Promise<FormCatalog> {
  const [services, products, solutions] = await Promise.all([getServices(), getProducts(), getSolutions()]);

  return {
    services: [
      ...services.map((service) => ({ value: service.slug, label: service.name })),
      { value: UNDEFINED_OPTION_VALUE, label: "Aún no lo tengo definido" },
    ],
    products: products.map((product) => ({ value: product.slug, label: product.name })),
    diagnosticTopics: [
      ...solutions.map((solution) => ({ value: solution.slug, label: solution.name })),
      { value: UNDEFINED_OPTION_VALUE, label: "No estoy seguro, quiero orientación" },
    ],
  };
}
