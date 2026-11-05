import { Container } from "@/components/layout/container";
import { SolutionCard } from "@/components/cards/solution-card";
import { FinalCta } from "@/components/shared/final-cta";
import { PageHero } from "@/components/shared/page-hero";
import { getSolutions } from "@/lib/content";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Soluciones empresariales",
  description:
    "Automatización de procesos, digitalización, integración de sistemas e inteligencia empresarial para resolver problemas operativos concretos.",
  path: "/soluciones",
});

export default async function SolutionsPage() {
  const solutions = await getSolutions();

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Soluciones", href: "/soluciones" }]}
        eyebrow="Soluciones"
        title="Partimos del problema, no de la tecnología."
        description="Agrupamos nuestra experiencia en líneas de solución. Cada una combina consultoría, desarrollo e implementación para atender un tipo de problema operativo concreto."
        primaryAction={{ label: "Agendar un diagnóstico", href: "/agendar-diagnostico" }}
      />

      <section aria-label="Líneas de solución" className="py-16 sm:py-20">
        <Container>
          <ul className="grid gap-5 md:grid-cols-2">
            {solutions.map((solution) => (
              <li key={solution.slug}>
                <SolutionCard solution={solution} />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <FinalCta
        title="¿No sabes por dónde empezar?"
        description="Un diagnóstico inicial nos permite entender tu operación e identificar qué solución tiene más impacto."
        action={{ label: "Agendar diagnóstico", href: "/agendar-diagnostico" }}
        secondaryAction={{ label: "Hablar con un especialista", href: "/contacto" }}
      />
    </>
  );
}
