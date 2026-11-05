import { cn } from "@/lib/utils";

type ContainerProps = React.ComponentProps<"div"> & {
  /** `narrow` limita el ancho para textos largos (páginas legales, artículos). */
  size?: "default" | "narrow";
  as?: "div" | "section" | "header" | "footer" | "nav";
};

export function Container({ size = "default", as: Comp = "div", className, ...props }: ContainerProps) {
  return (
    <Comp
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        size === "default" ? "max-w-[1280px]" : "max-w-3xl",
        className,
      )}
      {...props}
    />
  );
}
