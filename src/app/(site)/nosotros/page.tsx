import Link from "next/link";
import { ArrowRight, Boxes, Wrench } from "lucide-react";
import { Container } from "@/components/layout/container";
import { ProcessStep } from "@/components/cards/process-step";
import { ContentSection, HighlightGrid } from "@/components/shared/content-blocks";
import { FinalCta } from "@/components/shared/final-cta";
import { PageHero } from "@/components/shared/page-hero";
import { processStages } from "@/data/home";
import { buildMetadata } from "@/lib/metadata";
import { getSiteSettings } from "@/lib/content";

export const metadata = buildMetadata({
  title: "Nosotros",
  description:
    "Somos una empresa de tecnología que combina servicios IT a la medida y productos digitales propios para ayudar a las empresas a trabajar mejor.",
  path: "/nosotros",
});

const principles = [
  {
    title: "El negocio primero",
    description: "Empezamos por entender el problema y su impacto. La tecnología es el medio, no el objetivo.",
  },
  {
    title: "Transparencia",
    description: "Alcances claros, avances visibles y comunicación directa durante todo el proyecto.",
  },
  {
    title: "Calidad técnica",
    description: "Código mantenible, seguridad desde el diseño y documentación para que la solución perdure.",
  },
  {
    title: "Acompañamiento",
    description: "No entregamos y nos vamos: damos soporte y evolucionamos la solución contigo.",
  },
];

const units = [
  {
    icon: Wrench,
    name: "IT Solutions",
    description:
      "Servicios tecnológicos a la medida: desarrollo de software, web y móvil, automatización, inteligencia artificial, infraestructura, ciberseguridad y soporte.",
    href: "/servicios",
    linkLabel: "Ver servicios IT",
  },
  {
    icon: Boxes,
    name: "Digital Products",
    description:
      "Aplicaciones propias, estandarizadas y modulares para pequeñas y medianas empresas, comercializadas por suscripción. Actualmente en desarrollo.",
    href: "/productos",
    linkLabel: "Ver productos",
  },
];

export default async function AboutPage() {
  const { brandName } = await getSiteSettings();

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Nosotros", href: "/nosotros" }]}
        eyebrow={`Sobre ${brandName}`}
        title="Tecnología al servicio de empresas que quieren trabajar mejor."
        description="Ayudamos a pequeñas, medianas y grandes empresas a resolver problemas operativos con software, automatización e infraestructura confiable, y desarrollamos productos digitales para que más organizaciones accedan a herramientas profesionales."
      />

      <section aria-labelledby="unidades-title" className="py-16 sm:py-20">
        <Container>
          <h2 id="unidades-title" className="type-h2 max-w-2xl">
            Dos formas de trabajar contigo.
          </h2>
          <ul className="mt-10 grid gap-5 md:grid-cols-2">
            {units.map(({ icon: UnitIcon, name, description, href, linkLabel }) => (
              <li key={name} className="flex flex-col rounded-xl border border-border bg-surface p-7 sm:p-8">
                <span className="flex size-12 items-center justify-center rounded-md bg-muted text-secondary">
                  <UnitIcon className="size-6" aria-hidden="true" strokeWidth={1.75} />
                </span>
                <h3 className="mt-6 text-xl font-bold">{name}</h3>
                <p className="mt-3 leading-relaxed text-body">{description}</p>
                <Link href={href} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline">
                  {linkLabel}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <ContentSection id="principios-title" eyebrow="Principios" title="Cómo entendemos nuestro trabajo." tone="surface">
        <HighlightGrid items={principles} columns={4} />
      </ContentSection>

      <ContentSection
        id="metodologia-title"
        eyebrow="Metodología"
        title="Un proceso claro, de principio a fin."
        description="Cada proyecto avanza por etapas con entregables concretos."
      >
        <ol className="grid lg:grid-cols-5">
          {processStages.map((stage, index) => (
            <li key={stage.step}>
              <ProcessStep stage={stage} isLast={index === processStages.length - 1} />
            </li>
          ))}
        </ol>
      </ContentSection>

      <FinalCta
        title="El siguiente paso de tu empresa comienza con una buena solución."
        action={{ label: "Hablemos de tu proyecto", href: "/contacto" }}
      />
    </>
  );
}
