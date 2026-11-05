import "server-only";
import type { Highlight, IconName, Industry, Product, ProductStatus, Service, ServiceGroup, Solution } from "@/types/content";
import { apiGetAll, apiGetOrNull } from "./client";

/**
 * Lectura del contenido público desde Laravel, convertida a los mismos tipos
 * que usa hoy `src/data`. Al migrar las páginas basta con cambiar el origen
 * de los datos: los componentes no cambian.
 */

type ApiRelated = { slug: string; name: string };

type ApiCategory = { slug: string; name: string; type: "product" | "article"; description: string | null };

export type ApiProduct = {
  slug: string;
  name: string;
  category: ApiCategory | null;
  tagline: string;
  description: string;
  audience: string | null;
  status: ProductStatus;
  icon: string | null;
  is_featured: boolean;
  features: string[];
  problems: string[];
  modules: Highlight[];
};

export type ApiService = {
  slug: string;
  name: string;
  group: ServiceGroup;
  summary: string;
  headline: string | null;
  description: string | null;
  icon: string | null;
  benefits: Highlight[];
  includes: string[];
  ideal_for: string[];
};

export type ApiSolution = {
  slug: string;
  name: string;
  headline: string | null;
  summary: string;
  icon: string | null;
  signals: string[];
  approach: Highlight[];
  outcomes: string[];
  related_services: ApiRelated[];
  related_products: ApiRelated[];
};

export type ApiIndustry = {
  slug: string;
  name: string;
  summary: string;
  icon: string | null;
  challenges: string[];
  applications: string[];
  related_services: ApiRelated[];
  related_products: ApiRelated[];
};

export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  body?: string;
  coverImage: string | null;
  category: { slug: string; name: string } | null;
  author: string | null;
  publishedAt: string | null;
};

type ApiArticle = {
  slug: string;
  title: string;
  excerpt: string;
  body?: string;
  cover_image: string | null;
  category?: ApiCategory | null;
  author?: string | null;
  published_at: string | null;
};

/** Ícono por defecto si el contenido no define uno. */
const FALLBACK_ICON: IconName = "boxes";

const icon = (value: string | null): IconName => (value ?? FALLBACK_ICON) as IconName;
const slugs = (items: ApiRelated[] | undefined): string[] => (items ?? []).map((item) => item.slug);

export function toProduct(item: ApiProduct): Product {
  return {
    slug: item.slug,
    name: item.name,
    category: item.category?.name ?? "",
    tagline: item.tagline,
    description: item.description,
    features: item.features,
    status: item.status,
    icon: icon(item.icon),
    featured: item.is_featured,
    audience: item.audience ?? "",
    problems: item.problems,
    modules: item.modules,
  };
}

export function toService(item: ApiService): Service {
  return {
    slug: item.slug,
    name: item.name,
    summary: item.summary,
    group: item.group,
    icon: icon(item.icon),
    headline: item.headline ?? "",
    description: item.description ?? "",
    benefits: item.benefits,
    includes: item.includes,
    idealFor: item.ideal_for,
  };
}

export function toSolution(item: ApiSolution): Solution {
  return {
    slug: item.slug,
    name: item.name,
    headline: item.headline ?? "",
    summary: item.summary,
    icon: icon(item.icon),
    signals: item.signals,
    approach: item.approach,
    outcomes: item.outcomes,
    relatedServices: slugs(item.related_services),
    relatedProducts: slugs(item.related_products),
  };
}

export function toIndustry(item: ApiIndustry): Industry {
  return {
    slug: item.slug,
    name: item.name,
    summary: item.summary,
    challenges: item.challenges,
    icon: icon(item.icon),
    applications: item.applications,
    relatedServices: slugs(item.related_services),
    relatedProducts: slugs(item.related_products),
  };
}

export function toArticle(item: ApiArticle): Article {
  return {
    slug: item.slug,
    title: item.title,
    excerpt: item.excerpt,
    body: item.body,
    coverImage: item.cover_image,
    category: item.category ? { slug: item.category.slug, name: item.category.name } : null,
    author: item.author ?? null,
    publishedAt: item.published_at,
  };
}

export async function fetchProducts(): Promise<Product[]> {
  return (await apiGetAll<ApiProduct>("products")).map(toProduct);
}

export async function fetchProduct(slug: string): Promise<Product | null> {
  const item = await apiGetOrNull<ApiProduct>(`products/${encodeURIComponent(slug)}`);
  return item ? toProduct(item) : null;
}

export async function fetchServices(): Promise<Service[]> {
  return (await apiGetAll<ApiService>("services")).map(toService);
}

export async function fetchService(slug: string): Promise<Service | null> {
  const item = await apiGetOrNull<ApiService>(`services/${encodeURIComponent(slug)}`);
  return item ? toService(item) : null;
}

export async function fetchSolutions(): Promise<Solution[]> {
  return (await apiGetAll<ApiSolution>("solutions")).map(toSolution);
}

export async function fetchSolution(slug: string): Promise<Solution | null> {
  const item = await apiGetOrNull<ApiSolution>(`solutions/${encodeURIComponent(slug)}`);
  return item ? toSolution(item) : null;
}

export async function fetchIndustries(): Promise<Industry[]> {
  return (await apiGetAll<ApiIndustry>("industries")).map(toIndustry);
}

export async function fetchArticles(): Promise<Article[]> {
  return (await apiGetAll<ApiArticle>("articles")).map(toArticle);
}

export async function fetchArticle(slug: string): Promise<Article | null> {
  const item = await apiGetOrNull<ApiArticle>(`articles/${encodeURIComponent(slug)}`);
  return item ? toArticle(item) : null;
}
