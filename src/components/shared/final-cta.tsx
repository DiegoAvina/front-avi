import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";

type FinalCtaProps = {
  title: string;
  description?: string;
  action: { label: string; href: string };
  secondaryAction?: { label: string; href: string };
};

export function FinalCta({ title, description, action, secondaryAction }: FinalCtaProps) {
  return (
    <section aria-labelledby="cta-title" className="py-20 sm:py-24">
      <Container>
        <div className="bg-grid-dark relative overflow-hidden rounded-2xl bg-primary px-6 py-14 sm:px-12 sm:py-20 lg:px-20">
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-24 size-80 rounded-full bg-[radial-gradient(closest-side,rgb(54_169_225/0.25),transparent)]"
          />
          <div className="relative max-w-2xl">
            <h2 id="cta-title" className="type-h2 text-white">
              {title}
            </h2>
            {description && <p className="mt-5 text-lg leading-relaxed text-white/75">{description}</p>}
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="inverse">
                <Link href={action.href}>
                  {action.label}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              {secondaryAction && (
                <Button asChild size="lg" variant="inverse-outline">
                  <Link href={secondaryAction.href}>{secondaryAction.label}</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
