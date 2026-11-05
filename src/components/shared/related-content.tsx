import { ProductCard } from "@/components/cards/product-card";
import { ServiceCard } from "@/components/cards/service-card";
import { getProductsBySlugs } from "@/data/products";
import { getServicesBySlugs } from "@/data/services";
import { ContentSection } from "./content-blocks";

type RelatedProps = {
  id: string;
  title: string;
  eyebrow?: string;
  slugs: string[];
};

export function RelatedServices({ id, title, eyebrow = "Servicios relacionados", slugs }: RelatedProps) {
  const items = getServicesBySlugs(slugs);
  if (items.length === 0) return null;

  return (
    <ContentSection id={id} eyebrow={eyebrow} title={title}>
      <ul className="grid overflow-hidden rounded-xl border border-border bg-surface sm:grid-cols-2 lg:grid-cols-3 [&>li]:border-border max-sm:[&>li:not(:last-child)]:border-b sm:max-lg:[&>li:nth-child(odd)]:border-r sm:max-lg:[&>li:nth-child(-n+2)]:border-b lg:[&>li:not(:last-child)]:border-r">
        {items.map((service) => (
          <li key={service.slug}>
            <ServiceCard service={service} />
          </li>
        ))}
      </ul>
    </ContentSection>
  );
}

export function RelatedProducts({ id, title, eyebrow = "Productos relacionados", slugs }: RelatedProps) {
  const items = getProductsBySlugs(slugs);
  if (items.length === 0) return null;

  return (
    <ContentSection id={id} eyebrow={eyebrow} title={title} tone="surface">
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((product) => (
          <li key={product.slug}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </ContentSection>
  );
}
