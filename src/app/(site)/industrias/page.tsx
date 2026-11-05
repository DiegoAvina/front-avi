import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { CheckList } from "@/components/shared/content-blocks";
import { FinalCta } from "@/components/shared/final-cta";
import { Icon } from "@/components/shared/icon";
import { PageHero } from "@/components/shared/page-hero";
import { getIndustries, getProducts, getServices } from "@/lib/content";
import { getProductHref, getServiceHref } from "@/lib/routes";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Industrias",
  description:
    "Soluciones tecnológicas para manufactura, comercio, distribución y logística, y servicios profesionales en México.",
  path: "/industrias",
});

function LinkPills({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h4 className="text-xs font-semibold tracking-[0.08em] text-foreground/70 uppercase">{title}</h4>
      <ul className="mt-3 flex flex-wrap gap-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="inline-flex min-h-9 items-center gap-1 rounded-md border border-border bg-surface px-3 text-sm font-medium text-foreground transition-colors hover:border-secondary/40 hover:text-secondary"
            >
              {link.label}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Elementos del catálogo en el orden de los slugs relacionados. */
function pick<T extends { slug: string }>(items: T[], slugs: string[]): T[] {
  return slugs.map((slug) => items.find((item) => item.slug === slug)).filter((item): item is T => Boolean(item));
}

export default async function IndustriesPage() {
  const [industries, services, products] = await Promise.all([getIndustries(), getServices(), getProducts()]);

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Industrias", href: "/industrias" }]}
        eyebrow="Industrias"
        title="Tecnología adaptada a la realidad de cada sector."
        description="Cada industria tiene procesos, regulaciones y ritmos distintos. Partimos de esos retos para proponer soluciones que tu equipo pueda adoptar."
        primaryAction={{ label: "Agendar diagnóstico", href: "/agendar-diagnostico" }}
      />

      <nav aria-label="Industrias en esta página" className="border-b border-border bg-surface">
        <Container>
          <ul className="flex gap-1 overflow-x-auto py-3">
            {industries.map((industry) => (
              <li key={industry.slug} className="shrink-0">
                <a
                  href={`#${industry.slug}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold text-foreground hover:bg-muted"
                >
                  <Icon name={industry.icon} className="size-4 text-secondary" />
                  {industry.name}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </nav>

      <div className="divide-y divide-border">
        {industries.map((industry) => (
          <section
            key={industry.slug}
            id={industry.slug}
            aria-labelledby={`${industry.slug}-title`}
            className="scroll-mt-24 py-16 sm:py-20"
          >
            <Container className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="flex size-12 items-center justify-center rounded-md bg-primary text-highlight">
                  <Icon name={industry.icon} className="size-6" />
                </span>
                <h2 id={`${industry.slug}-title`} className="type-h2 mt-6">
                  {industry.name}
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-body">{industry.summary}</p>
                <h3 className="mt-8 text-base font-bold">Retos frecuentes</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {industry.challenges.map((challenge) => (
                    <li key={challenge} className="rounded-full bg-muted px-3 py-1 text-sm font-medium text-foreground">
                      {challenge}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 lg:col-span-7">
                <h3 className="text-lg font-bold">Cómo podemos ayudarte</h3>
                <CheckList className="mt-5" items={industry.applications} />
                <div className="mt-8 grid gap-6 border-t border-border pt-6 sm:grid-cols-2">
                  <LinkPills
                    title="Servicios"
                    links={pick(services, industry.relatedServices).map((service) => ({
                      label: service.name,
                      href: getServiceHref(service.slug),
                    }))}
                  />
                  <LinkPills
                    title="Productos (en desarrollo)"
                    links={pick(products, industry.relatedProducts).map((product) => ({
                      label: product.name,
                      href: getProductHref(product.slug),
                    }))}
                  />
                </div>
              </div>
            </Container>
          </section>
        ))}
      </div>

      <FinalCta
        title="¿Tu industria no aparece aquí?"
        description="Trabajamos con empresas de distintos sectores. Cuéntanos cómo opera la tuya."
        action={{ label: "Hablemos de tu proyecto", href: "/contacto" }}
      />
    </>
  );
}
