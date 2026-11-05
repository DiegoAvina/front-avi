import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getProductHref, productStatusLabel } from "@/data/products";
import type { Product } from "@/types/content";
import { cn } from "@/lib/utils";
import { ProductPreview } from "./product-preview";

type ProductCardProps = {
  product: Product;
  className?: string;
};

const statusStyles: Record<Product["status"], string> = {
  in_development: "bg-warning/10 text-warning",
  beta: "bg-secondary/10 text-secondary",
  available: "bg-success/10 text-success",
};

export function ProductCard({ product, className }: ProductCardProps) {
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-xl border border-border bg-surface p-4 transition-shadow hover:shadow-lg hover:shadow-primary/5",
        className,
      )}
    >
      <ProductPreview product={product} />

      <div className="flex flex-1 flex-col px-2 pt-5 pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold tracking-[0.08em] text-secondary uppercase">{product.category}</span>
          <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", statusStyles[product.status])}>
            {productStatusLabel[product.status]}
          </span>
        </div>
        <h3 className="mt-3 text-lg font-bold">{product.name}</h3>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-body">{product.description}</p>

        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`Funcionalidades de ${product.name}`}>
          {product.features.map((feature) => (
            <li key={feature} className="rounded-md border border-border px-2 py-1 text-xs font-medium text-foreground/80">
              {feature}
            </li>
          ))}
        </ul>

        <Link
          href={getProductHref(product.slug)}
          className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-secondary after:absolute after:inset-0 after:rounded-xl"
        >
          Conocer el producto<span className="sr-only">: {product.name}</span>
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
