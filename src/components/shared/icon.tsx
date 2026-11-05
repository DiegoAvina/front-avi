import {
  Boxes,
  Brain,
  Briefcase,
  ClipboardList,
  Code,
  Contact,
  EyeOff,
  Factory,
  FileCheck,
  FileStack,
  Globe,
  Hand,
  LifeBuoy,
  PenTool,
  Plug,
  Rocket,
  Search,
  Server,
  Shield,
  ShoppingCart,
  Smartphone,
  Store,
  TrendingUp,
  Truck,
  Unplug,
  Users,
  Wallet,
  Workflow,
  Wrench,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";
import type { IconName } from "@/types/content";
import { cn } from "@/lib/utils";

/**
 * Registro de íconos por nombre. El contenido (y en el futuro la API)
 * referencia íconos con un string, nunca con componentes.
 */
const icons: Record<IconName, LucideIcon> = {
  code: Code,
  workflow: Workflow,
  server: Server,
  globe: Globe,
  smartphone: Smartphone,
  "shopping-cart": ShoppingCart,
  brain: Brain,
  shield: Shield,
  "life-buoy": LifeBuoy,
  plug: Plug,
  "file-stack": FileStack,
  "eye-off": EyeOff,
  unplug: Unplug,
  boxes: Boxes,
  users: Users,
  wrench: Wrench,
  "file-check": FileCheck,
  contact: Contact,
  wallet: Wallet,
  truck: Truck,
  "clipboard-list": ClipboardList,
  factory: Factory,
  store: Store,
  briefcase: Briefcase,
  search: Search,
  "pen-tool": PenTool,
  rocket: Rocket,
  "trending-up": TrendingUp,
  hand: Hand,
};

type IconProps = LucideProps & { name: IconName };

/** Ícono decorativo: el significado siempre se acompaña de texto visible. */
export function Icon({ name, strokeWidth = 1.75, ...props }: IconProps) {
  const Component = icons[name];
  return <Component aria-hidden="true" strokeWidth={strokeWidth} {...props} />;
}

type IconBadgeProps = {
  name: IconName;
  size?: "md" | "lg";
  tone?: "default" | "inverse";
  className?: string;
};

/** Ícono dentro de un contenedor cuadrado redondeado. */
export function IconBadge({ name, size = "md", tone = "default", className }: IconBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md",
        size === "md" ? "size-10" : "size-12",
        tone === "default" ? "bg-muted text-secondary" : "bg-white/10 text-highlight",
        className,
      )}
    >
      <Icon name={name} className={size === "md" ? "size-5" : "size-6"} />
    </span>
  );
}
