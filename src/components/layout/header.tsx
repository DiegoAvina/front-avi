import Link from "next/link";
import { Button } from "@/components/ui/button";
import { mainNavigation } from "@/data/navigation";
import { siteConfig } from "@/lib/site-config";
import { Container } from "./container";
import { DesktopNav } from "./desktop-nav";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <Container className="flex h-[72px] items-center justify-between gap-6">
        <Logo />
        <DesktopNav items={mainNavigation} />
        <div className="flex items-center gap-2">
          <Button asChild className="hidden sm:inline-flex">
            <Link href="/contacto">Contacto</Link>
          </Button>
          <MobileNav items={mainNavigation} brandName={siteConfig.brandName} />
        </div>
      </Container>
    </header>
  );
}
