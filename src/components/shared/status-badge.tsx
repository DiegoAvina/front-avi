import { productStatusLabel } from "@/lib/content-labels";
import type { ProductStatus } from "@/types/content";
import { cn } from "@/lib/utils";

const statusStyles: Record<ProductStatus, string> = {
  in_development: "bg-warning/10 text-warning",
  beta: "bg-secondary/10 text-secondary",
  available: "bg-success/10 text-success",
  discontinued: "bg-muted text-body",
};

export function StatusBadge({ status, className }: { status: ProductStatus; className?: string }) {
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold", statusStyles[status], className)}>
      {productStatusLabel[status]}
    </span>
  );
}
