import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { IconBadge } from "@/components/shared/icon";
import { CheckList, ContentSection, HighlightGrid } from "@/components/shared/content-blocks";
import { FinalCta } from "@/components/shared/final-cta";
import { PageHero } from "@/components/shared/page-hero";
import { RelatedProducts, RelatedServices } from "@/components/shared/related-content";
import { RichText } from "@/components/shared/rich-text";
import { TechBackground } from "@/components/shared/tech-scene/tech-background";
import { getSolution, getSolutions } from "@/lib/content";
import { getSolutionHref } from "@/lib/routes";
import { buildMetadata } from "@/lib/metadata";

/** Soluciones cuyo encabezado usa la escena 3D animada de fondo. */
const SOLUTIONS_WITH_SCENE = new Set(["automatizacion"]);

export async function generateStaticParams() {
  const solutions = await getSolutions();
  return solutions.map((solution) => ({ slug: solution.slug }));
}

export async function generateMetadata({ params }: PageProps<"/soluciones/[slug]">) {
  const { slug } = await params;
  const solution = await getSolution(slug);
  if (!solution) return {};
  return buildMetadata({ title: solution.name, description: solution.summary, path: getSolutionHref(slug), seo: solution.seo });
}

export default async function SolutionPage({ params }: PageProps<"/soluciones/[slug]">) {
  const { slug } = await params;
  const solution = await getSolution(slug);
  if (!solution) notFound();

  const withScene = SOLUTIONS_WITH_SCENE.has(slug);
  const signalsCard = (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <IconBadge name={solution.icon} />
        <h2 className="text-lg font-bold">¿Te identificas con alguna de estas situaciones?</h2>
      </div>
      <CheckList className="mt-6" items={solution.signals} />
    </div>
  );

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: "Soluciones", href: "/soluciones" },
          { label: solution.name, href: getSolutionHref(slug) },
        ]}
        eyebrow="Solución"
        title={solution.name}
        description={`${solution.headline} ${solution.summary}`}
        primaryAction={{ label: "Agendar diagnóstico", href: "/agendar-diagnostico" }}
        secondaryAction={{ label: "Solicitar cotización", href: "/solicitar-cotizacion" }}
        background={withScene ? <TechBackground /> : undefined}
        aside={withScene ? <div aria-hidden="true" className="h-72 sm:h-96 lg:h-[420px]" /> : signalsCard}
      />

      {/* Con escena de fondo, la tarjeta de señales pasa debajo del encabezado */}
      {withScene && (
        <section className="pt-16 sm:pt-20">
          <Container>
            <div className="max-w-3xl">{signalsCard}</div>
          </Container>
        </section>
      )}

      <ContentSection
        id="enfoque-title"
        eyebrow="Cómo lo abordamos"
        title="Un enfoque por etapas, con resultados verificables."
      >
        <HighlightGrid items={solution.approach} numbered columns={4} />
      </ContentSection>

      <section aria-labelledby="resultados-title" className="pb-16 sm:pb-20">
        <Container>
          <div className="grid gap-8 rounded-2xl bg-primary p-8 sm:p-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="eyebrow text-highlight">Lo que buscamos lograr</p>
              <h2 id="resultados-title" className="type-h2 mt-3 text-white">
                Resultados que puedes medir en tu operación.
              </h2>
            </div>
            <ul className="space-y-4 lg:col-span-7">
              {solution.outcomes.map((outcome) => (
                <li key={outcome} className="border-b border-white/10 pb-4 text-lg font-medium text-white last:border-0">
                  {outcome}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <RelatedServices id="servicios-relacionados" title="Servicios que intervienen en esta solución" slugs={solution.relatedServices} />
      <RelatedProducts id="productos-relacionados" title="Productos que complementan esta solución" slugs={solution.relatedProducts} />

      {solution.bodyHtml && (
        <ContentSection id="detalle-title" eyebrow="Detalle" title="Más información.">
          <RichText html={solution.bodyHtml} />
        </ContentSection>
      )}

      <FinalCta
        title="Revisemos juntos tu caso."
        description="En un diagnóstico inicial identificamos el punto de partida y los primeros pasos con mayor impacto."
        action={{ label: "Agendar diagnóstico", href: "/agendar-diagnostico" }}
        secondaryAction={{ label: "Solicitar cotización", href: "/solicitar-cotizacion" }}
      />
    </>
  );
}
