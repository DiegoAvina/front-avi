import { Icon } from "@/components/shared/icon";
import type { Product } from "@/types/content";

/**
 * "Imagen" del producto: una vista conceptual de interfaz construida con
 * componentes, no una captura de un producto terminado.
 */
export function ProductPreview({ product }: { product: Pick<Product, "name" | "icon" | "features"> }) {
  return (
    <div
      role="img"
      aria-label={`Vista conceptual de la interfaz de ${product.name}`}
      className="relative aspect-[16/10] overflow-hidden rounded-lg border border-border bg-background"
    >
      <div className="bg-grid absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="absolute inset-x-4 top-4 bottom-0 rounded-t-lg border border-b-0 border-border bg-surface shadow-sm">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2">
          <span className="flex size-6 items-center justify-center rounded-md bg-primary text-highlight">
            <Icon name={product.icon} className="size-3.5" />
          </span>
          <span className="h-2 w-20 rounded-full bg-muted" />
          <span className="ml-auto h-4 w-12 rounded-md bg-secondary/15" />
        </div>
        <div className="grid grid-cols-3 gap-2 p-3">
          {product.features.slice(0, 3).map((feature, index) => (
            <div key={feature} className="rounded-md border border-border p-2">
              <span className="block h-1.5 w-8 rounded-full bg-muted" />
              <span
                className={index === 0 ? "mt-2 block h-3 w-10 rounded bg-secondary/70" : "mt-2 block h-3 w-8 rounded bg-highlight/40"}
              />
            </div>
          ))}
        </div>
        <div className="space-y-2 px-3">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-highlight/60" />
              <span className="h-1.5 flex-1 rounded-full bg-muted" />
              <span className="h-1.5 w-8 rounded-full bg-muted" />
            </div>
          ))}
        </div>
      </div>
      <span className="absolute right-2.5 bottom-2.5 rounded-md bg-primary/85 px-2 py-0.5 text-[0.625rem] font-semibold text-white">
        Vista conceptual
      </span>
    </div>
  );
}
