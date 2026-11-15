import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "radix-ui";

/**
 * Botón base (shadcn/ui) adaptado al sistema de diseño:
 * - Tamaños con objetivo táctil ≥ 44 px en `default` y `lg`.
 * - Variante `inverse` para fondos oscuros.
 * - `asChild` permite renderizar un <Link> conservando estilos.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-transparent font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform] duration-200 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-sm hover:bg-[#1b3a5a] dark:bg-[#4fd8f0] dark:text-[#06102a] dark:hover:bg-[#7fe4f5]",
        secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-[#125a83] dark:hover:bg-[#7fe4f5]",
        outline: "border-border bg-surface text-foreground hover:border-secondary/40 hover:bg-muted",
        ghost: "text-foreground hover:bg-muted",
        inverse: "bg-white text-primary shadow-sm hover:bg-[#e6eef5]",
        "inverse-outline": "border-white/25 text-white hover:border-white/50 hover:bg-white/10",
        link: "h-auto px-0 text-secondary underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 px-3.5 text-sm",
        default: "h-11 px-5 text-[0.9375rem]",
        lg: "h-12 px-6 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

function Button({ className, variant = "default", size = "default", asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants, type ButtonProps };
