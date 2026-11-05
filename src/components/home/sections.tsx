import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { CapabilityCard } from "@/components/cards/capability-card";
import { ProblemCard } from "@/components/cards/problem-card";
import { ProductCard } from "@/components/cards/product-card";
import { ServiceCard } from "@/components/cards/service-card";
import { IndustryCard } from "@/components/cards/industry-card";
import { ProcessStep } from "@/components/cards/process-step";
import type { BusinessProblem, Capability, Industry, ProcessStage, Product, Service } from "@/types/content";

const sectionSpacing = "py-20 sm:py-24 lg:py-28";

export function CapabilitiesSection({ capabilities }: { capabilities: Capability[] }) {
  return (
    <section aria-labelledby="capacidades-title" className={sectionSpacing}>
      <Container>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <SectionHeading
            id="capacidades-title"
            eyebrow="Capacidades"
            title="Tecnología integral para cada etapa de tu operación."
            className="lg:col-span-7"
          />
          <p className="text-lg leading-relaxed text-body lg:col-span-5">
            Tres áreas de especialidad que trabajan juntas: construimos el software, automatizamos los procesos y
            sostenemos la infraestructura sobre la que opera tu empresa.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {capabilities.map((capability, index) => (
            <Reveal key={capability.id} delay={index * 0.06}>
              <CapabilityCard capability={capability} emphasis={index === 1} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function ProblemsSection({ problems }: { problems: BusinessProblem[] }) {
  return (
    <section aria-labelledby="problemas-title" className={`${sectionSpacing} border-y border-border bg-surface`}>
      <Container className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              id="problemas-title"
              eyebrow="Problemas que resolvemos"
              title="Si tu operación se ve así, podemos ayudarte."
              description="Partimos de problemas concretos del negocio, no de una tecnología en particular."
            />
            <Button asChild variant="outline" className="mt-8">
              <Link href="/agendar-diagnostico">Agendar un diagnóstico</Link>
            </Button>
          </div>
        </div>

        <ul className="space-y-4 lg:col-span-8">
          {problems.map((problem, index) => (
            <Reveal as="li" key={problem.id} delay={index * 0.05}>
              <ProblemCard problem={problem} />
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export function ProductsSection({ products }: { products: Product[] }) {
  return (
    <section aria-labelledby="productos-title" className={sectionSpacing}>
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="productos-title"
            eyebrow="Productos digitales"
            title="Aplicaciones listas para implementar."
            description="Estamos construyendo una línea de aplicaciones modulares para pequeñas y medianas empresas: fáciles de adoptar y con una suscripción accesible."
          />
          <Button asChild variant="outline" className="self-start lg:self-auto">
            <Link href="/productos">
              Ver catálogo completo
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <p className="mt-8 flex max-w-3xl items-start gap-3 rounded-lg border border-border bg-surface p-4 text-sm leading-relaxed text-body">
          <Info className="mt-0.5 size-4 shrink-0 text-secondary" aria-hidden="true" />
          <span>
            Nuestros productos se encuentran <strong className="font-semibold text-foreground">en desarrollo</strong>. Únete a la
            lista de acceso anticipado para conocerlos antes de su lanzamiento y ayudarnos a definir sus funcionalidades.
          </span>
        </p>

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {products.map((product, index) => (
            <Reveal as="li" key={product.slug} delay={index * 0.05}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export function ServicesSection({ services }: { services: Service[] }) {
  return (
    <section aria-labelledby="servicios-title" className={`${sectionSpacing} bg-grid-dark bg-primary`}>
      <Container>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <SectionHeading
            id="servicios-title"
            eyebrow="Servicios IT"
            title="Servicios tecnológicos especializados."
            tone="inverse"
            className="lg:col-span-7"
          />
          <div className="lg:col-span-5 lg:text-right">
            <Button asChild variant="inverse-outline">
              <Link href="/servicios">
                Todos los servicios
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>

        <ul className="mt-14 grid overflow-hidden rounded-xl border border-white/10 sm:grid-cols-2 lg:grid-cols-4 [&>li]:border-white/10 [&>li]:border-b sm:[&>li:nth-child(odd)]:border-r lg:[&>li]:border-r lg:[&>li:nth-child(4n)]:border-r-0 lg:[&>li:nth-last-child(-n+4)]:border-b-0 sm:max-lg:[&>li:nth-last-child(-n+2)]:border-b-0 max-sm:[&>li:last-child]:border-b-0">
          {services.map((service) => (
            <li key={service.slug}>
              <ServiceCard service={service} tone="inverse" />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export function IndustriesSection({ industries }: { industries: Industry[] }) {
  return (
    <section aria-labelledby="industrias-title" className={sectionSpacing}>
      <Container>
        <SectionHeading
          id="industrias-title"
          eyebrow="Industrias"
          title="Soluciones que entienden tu sector."
          description="Cada industria tiene procesos, regulaciones y ritmos distintos. Adaptamos la tecnología a esa realidad."
        />
        <ul className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {industries.map((industry, index) => (
            <Reveal as="li" key={industry.slug} delay={index * 0.05}>
              <IndustryCard industry={industry} />
            </Reveal>
          ))}
        </ul>
        <div className="mt-12">
          <Link href="/industrias" className="inline-flex items-center gap-1.5 font-semibold text-secondary hover:underline">
            Conocer cómo trabajamos por industria
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </section>
  );
}

export function MethodologySection({ stages }: { stages: ProcessStage[] }) {
  return (
    <section aria-labelledby="metodologia-title" className={`${sectionSpacing} border-t border-border bg-surface`}>
      <Container>
        <SectionHeading
          id="metodologia-title"
          eyebrow="Metodología"
          title="Un proceso claro, de principio a fin."
          description="Trabajamos por etapas con entregables concretos, para que siempre sepas en qué punto está tu proyecto."
        />
        <ol className="mt-14 grid lg:grid-cols-5">
          {stages.map((stage, index) => (
            <li key={stage.step}>
              <ProcessStep stage={stage} isLast={index === stages.length - 1} />
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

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
