"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import type { NavItem } from "@/types/content";
import { cn } from "@/lib/utils";

type DesktopNavProps = {
  items: NavItem[];
};

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

const linkBase =
  "inline-flex h-10 items-center rounded-md px-3 text-[0.9375rem] font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground";

export function DesktopNav({ items }: DesktopNavProps) {
  const pathname = usePathname();

  return (
    <NavigationMenu aria-label="Navegación principal" className="hidden lg:flex">
      <NavigationMenuList className="gap-0.5">
        {items.map((item) =>
          item.children ? (
            <NavigationMenuItem key={item.href}>
              <NavigationMenuTrigger
                className={cn(
                  linkBase,
                  "h-10 bg-transparent",
                  isActive(pathname, item.href) && "text-secondary",
                )}
              >
                {item.label}
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <div className="w-[560px] p-2">
                  <ul className="grid grid-cols-2 gap-1">
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <NavigationMenuLink asChild active={pathname === child.href}>
                          <Link
                            href={child.href}
                            className="block rounded-md p-3 transition-colors hover:bg-muted focus-visible:bg-muted data-[active=true]:bg-muted"
                          >
                            <span className="block text-sm font-semibold text-foreground">{child.label}</span>
                            {child.description && (
                              <span className="mt-1 block text-[0.8125rem] leading-snug text-body">
                                {child.description}
                              </span>
                            )}
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2 border-t border-border px-3 pt-3 pb-1">
                    <NavigationMenuLink asChild>
                      <Link
                        href={item.href}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline"
                      >
                        Ver todo en {item.label}
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </NavigationMenuLink>
                  </div>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
          ) : (
            <NavigationMenuItem key={item.href}>
              <NavigationMenuLink asChild active={isActive(pathname, item.href)}>
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className={cn(linkBase, isActive(pathname, item.href) && "text-secondary")}
                >
                  {item.label}
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          ),
        )}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
