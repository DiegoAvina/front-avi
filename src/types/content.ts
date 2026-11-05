/**
 * Tipos de dominio del contenido público.
 * Reflejan los recursos que expondrá la API de Laravel (/api/v1),
 * de modo que reemplazar `src/data` por la API no cambie los componentes.
 */

/** Nombre de un ícono registrado en `components/shared/icon.tsx`. */
export type IconName =
  | "code"
  | "workflow"
  | "server"
  | "globe"
  | "smartphone"
  | "shopping-cart"
  | "brain"
  | "shield"
  | "life-buoy"
  | "plug"
  | "file-stack"
  | "eye-off"
  | "unplug"
  | "boxes"
  | "users"
  | "wrench"
  | "file-check"
  | "contact"
  | "wallet"
  | "truck"
  | "clipboard-list"
  | "factory"
  | "store"
  | "briefcase"
  | "search"
  | "pen-tool"
  | "rocket"
  | "trending-up"
  | "hand";

export type Capability = {
  id: string;
  title: string;
  description: string;
  icon: IconName;
  items: string[];
  href: string;
};

export type BusinessProblem = {
  id: string;
  problem: string;
  symptom: string;
  solution: string;
  icon: IconName;
  href: string;
};

/** Estado comercial real del producto. Nunca se presenta un producto en desarrollo como disponible. */
export type ProductStatus = "in_development" | "beta" | "available" | "discontinued";

/** SEO por página administrado en el panel. */
export type Seo = {
  title?: string | null;
  description?: string | null;
};

/** Bloque título + descripción reutilizado en beneficios, módulos y enfoques. */
export type Highlight = {
  title: string;
  description: string;
};

export type Product = {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  features: string[];
  status: ProductStatus;
  icon: IconName;
  featured?: boolean;
  /** Para quién está pensado. */
  audience: string;
  /** Problemas que resuelve, en lenguaje de negocio. */
  problems: string[];
  /** Módulos previstos (alcance planeado, no disponible aún). */
  modules: Highlight[];
  /** Descripción detallada en HTML seguro (generado por la API desde Markdown). */
  bodyHtml?: string | null;
  imageUrl?: string | null;
  seo?: Seo | null;
};

export type ServiceGroup = "software" | "automation_ai" | "infrastructure";

export type Service = {
  slug: string;
  name: string;
  summary: string;
  group: ServiceGroup;
  icon: IconName;
  headline: string;
  description: string;
  benefits: Highlight[];
  includes: string[];
  idealFor: string[];
  /** Descripción detallada en HTML seguro (generado por la API desde Markdown). */
  bodyHtml?: string | null;
  imageUrl?: string | null;
  seo?: Seo | null;
};

export type Solution = {
  slug: string;
  name: string;
  headline: string;
  summary: string;
  icon: IconName;
  /** Señales de que la empresa tiene este problema. */
  signals: string[];
  approach: Highlight[];
  outcomes: string[];
  relatedServices: string[];
  relatedProducts: string[];
  /** Descripción detallada en HTML seguro (generado por la API desde Markdown). */
  bodyHtml?: string | null;
  imageUrl?: string | null;
  seo?: Seo | null;
};

export type Industry = {
  slug: string;
  name: string;
  summary: string;
  challenges: string[];
  icon: IconName;
  /** Cómo aplicamos tecnología en esta industria. */
  applications: string[];
  relatedServices: string[];
  relatedProducts: string[];
  imageUrl?: string | null;
  seo?: Seo | null;
};

export type ProcessStage = {
  step: number;
  title: string;
  description: string;
  deliverable: string;
  icon: IconName;
};

export type NavLink = {
  label: string;
  href: string;
  description?: string;
};

export type NavItem = NavLink & {
  children?: NavLink[];
};
