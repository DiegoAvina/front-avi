import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { IconBadge } from "@/components/shared/icon";
import { CheckList, ContentSection, HighlightGrid } from "@/components/shared/content-blocks";
import { FinalCta } from "@/components/shared/final-cta";
import { PageHero } from "@/components/shared/page-hero";
import { RelatedServices } from "@/components/shared/related-content";
import { RichText } from "@/components/shared/rich-text";
import { getService, getServices } from "@/lib/content";
import { serviceGroupLabel } from "@/lib/content-labels";
import { getQuoteHref, getServiceHref } from "@/lib/routes";
import { buildMetadata } from "@/lib/metadata";

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: PageProps<"/servicios/[slug]">) {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return {};
  return buildMetadata({ title: service.name, description: service.summary, path: getServiceHref(slug), seo: service.seo });
}

export default async function ServicePage({ params }: PageProps<"/servicios/[slug]">) {
  const { slug } = await params;
  const [service, services] = await Promise.all([getService(slug), getServices()]);
  if (!service) notFound();

  const quoteHref = getQuoteHref(service.slug);
  const otherServices = services.filter((item) => item.group === service.group && item.slug !== service.slug);
  const related = (otherServices.length > 0 ? otherServices : services.filter((item) => item.slug !== service.slug))
    .slice(0, 3)
    .map((item) => item.slug);

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: "Servicios IT", href: "/servicios" },
          { label: service.name, href: getServiceHref(slug) },
        ]}
        eyebrow={serviceGroupLabel[service.group]}
        title={service.name}
        description={service.headline}
        primaryAction={{ label: "Solicitar cotización", href: quoteHref }}
        secondaryAction={{ label: "Hablemos de tu proyecto", href: "/contacto" }}
        aside={
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
            <IconBadge name={service.icon} size="lg" />
            <p className="mt-5 text-lg leading-relaxed text-foreground">{service.description}</p>
          </div>
        }
      />

      <ContentSection id="beneficios-title" eyebrow="Beneficios" title="Lo que este servicio aporta a tu empresa.">
        <HighlightGrid items={service.benefits} columns={4} />
      </ContentSection>

      <section aria-label="Alcance del servicio" className="border-y border-border bg-surface py-16 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-3">Alcance</p>
            <h2 className="type-h2">¿Qué incluye?</h2>
            <CheckList className="mt-8" columns={2} items={service.includes} />
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-xl bg-muted p-6 sm:p-8">
              <h2 className="text-xl font-bold">Ideal para</h2>
              <ul className="mt-5 space-y-3">
                {service.idealFor.map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed text-foreground">
                    <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-secondary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <RelatedServices id="otros-servicios" eyebrow="También te puede interesar" title="Servicios complementarios" slugs={related} />

      {service.bodyHtml && (
        <ContentSection id="detalle-title" eyebrow="Detalle" title="Más información.">
          <RichText html={service.bodyHtml} />
        </ContentSection>
      )}

      <FinalCta
        title="Hablemos de lo que tu empresa necesita."
        description={`Cuéntanos tu proyecto de ${service.name} y te enviaremos una propuesta con alcance, entregables, tiempos y costos.`}
        action={{ label: "Solicitar cotización", href: quoteHref }}
        secondaryAction={{ label: "Agendar diagnóstico", href: "/agendar-diagnostico" }}
      />
    </>
  );
}
