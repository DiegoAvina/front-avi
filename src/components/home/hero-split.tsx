import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { DashboardVisual } from "./dashboard-visual";

type HeroAction = { label: string; href: string };

type HeroSplitProps = {
  eyebrow?: string;
  title: string;
  description: string;
  primaryAction: HeroAction;
  secondaryAction?: HeroAction;
  highlights?: string[];
  visual?: React.ReactNode;
};

export function HeroSplit({
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  highlights,
  visual = <DashboardVisual />,
}: HeroSplitProps) {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="bg-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <div
        aria-hidden="true"
        className="absolute top-0 right-0 h-[520px] w-[620px] bg-[radial-gradient(closest-side,rgb(54_169_225/0.12),transparent)]"
      />

      <Container className="relative grid items-center gap-16 pt-14 pb-24 sm:pt-20 lg:grid-cols-12 lg:gap-10 lg:pt-24 lg:pb-32">
        <div className="lg:col-span-6 xl:col-span-5">
          {eyebrow && <p className="eyebrow mb-5">{eyebrow}</p>}
          <h1 id="hero-title" className="type-display">
            {title}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-body">{description}</p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href={primaryAction.href}>
                {primaryAction.label}
                <ArrowRight className="transition-transform group-hover/button:translate-x-0.5" aria-hidden="true" />
              </Link>
            </Button>
            {secondaryAction && (
              <Button asChild size="lg" variant="outline">
                <Link href={secondaryAction.href}>{secondaryAction.label}</Link>
              </Button>
            )}
          </div>

          {highlights && highlights.length > 0 && (
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-foreground/80">
              {highlights.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-highlight" />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-6 xl:col-span-7 xl:pl-10">{visual}</div>
      </Container>
    </section>
  );
}
