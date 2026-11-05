"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { NavItem } from "@/types/content";

type MobileNavProps = {
  items: NavItem[];
  brandName: string;
};

export function MobileNav({ items, brandName }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Abrir menú">
          <Menu className="size-6" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full max-w-sm gap-0 overflow-y-auto p-0">
        <div className="border-b border-border px-5 py-4">
          <SheetTitle className="font-heading text-base font-bold text-foreground">{brandName}</SheetTitle>
          <SheetDescription className="sr-only">Menú de navegación del sitio</SheetDescription>
        </div>

        <nav aria-label="Navegación móvil" className="px-3 py-3">
          <ul className="flex flex-col">
            {items.map((item) =>
              item.children ? (
                <li key={item.href}>
                  <details className="group">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-md px-3 text-base font-semibold text-foreground hover:bg-muted [&::-webkit-details-marker]:hidden">
                      {item.label}
                      <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <ul className="mb-2 ml-3 border-l border-border pl-3">
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <SheetClose asChild>
                            <Link href={child.href} className="flex min-h-11 items-center rounded-md px-3 text-[0.9375rem] text-body hover:bg-muted hover:text-foreground">
                              {child.label}
                            </Link>
                          </SheetClose>
                        </li>
                      ))}
                      <li>
                        <SheetClose asChild>
                          <Link href={item.href} className="flex min-h-11 items-center rounded-md px-3 text-[0.9375rem] font-semibold text-secondary hover:bg-muted">
                            Ver todo
                          </Link>
                        </SheetClose>
                      </li>
                    </ul>
                  </details>
                </li>
              ) : (
                <li key={item.href}>
                  <SheetClose asChild>
                    <Link href={item.href} className="flex min-h-12 items-center rounded-md px-3 text-base font-semibold text-foreground hover:bg-muted">
                      {item.label}
                    </Link>
                  </SheetClose>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="mt-auto border-t border-border p-5">
          <SheetClose asChild>
            <Button asChild size="lg" className="w-full">
              <Link href="/contacto">Hablemos de tu proyecto</Link>
            </Button>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
