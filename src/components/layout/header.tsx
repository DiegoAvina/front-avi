import Link from "next/link";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { getNavigation, getSiteSettings } from "@/lib/content";
import { Container } from "./container";
import { DesktopNav } from "./desktop-nav";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";

export async function Header() {
  const [{ main }, { brandName }] = await Promise.all([getNavigation(), getSiteSettings()]);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <Container className="flex h-[72px] items-center justify-between gap-6">
        <Logo />
        <DesktopNav items={main} />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild className="hidden sm:inline-flex">
            <Link href="/contacto">Contacto</Link>
          </Button>
          <MobileNav items={main} brandName={brandName} />
        </div>
      </Container>
    </header>
  );
}
