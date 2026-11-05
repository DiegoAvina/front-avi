import { Container } from "@/components/layout/container";
import { ServiceCard } from "@/components/cards/service-card";
import { FinalCta } from "@/components/shared/final-cta";
import { PageHero } from "@/components/shared/page-hero";
import { SectionHeading } from "@/components/shared/section-heading";
import { getServices } from "@/lib/content";
import { serviceGroupLabel } from "@/lib/content-labels";
import { buildMetadata } from "@/lib/metadata";
import type { ServiceGroup } from "@/types/content";

export const metadata = buildMetadata({
  title: "Servicios IT",
  description:
    "Desarrollo de software, sitios web, apps móviles, comercio electrónico, inteligencia artificial, infraestructura, ciberseguridad y soporte IT para empresas.",
  path: "/servicios",
});

const groupDescriptions: Record<ServiceGroup, string> = {
  software: "Construimos el software que tu operación necesita, de principio a fin.",
  automation_ai: "Aplicamos inteligencia artificial donde aporta un beneficio claro y medible.",
  infrastructure: "Diseñamos, protegemos y administramos la base tecnológica de tu empresa.",
};

const groups = Object.keys(serviceGroupLabel) as ServiceGroup[];

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Servicios IT", href: "/servicios" }]}
        eyebrow="Servicios IT"
        title="Servicios tecnológicos para cada etapa de tu operación."
        description="Desde el desarrollo de software hasta la infraestructura que lo sostiene: un mismo equipo responsable de que la tecnología funcione para tu negocio."
        primaryAction={{ label: "Solicitar cotización", href: "/solicitar-cotizacion" }}
        secondaryAction={{ label: "Hablemos de tu proyecto", href: "/contacto" }}
      />

      {groups.map((group) => {
        const items = services.filter((service) => service.group === group);
        const headingId = `grupo-${group}`;
        return (
          <section key={group} aria-labelledby={headingId} className="py-14 sm:py-16 [&+&]:pt-0">
            <Container className="grid gap-8 lg:grid-cols-12">
              <SectionHeading
                id={headingId}
                eyebrow={`${items.length} ${items.length === 1 ? "servicio" : "servicios"}`}
                title={serviceGroupLabel[group]}
                description={groupDescriptions[group]}
                className="lg:col-span-4"
              />
              <ul className="grid overflow-hidden rounded-xl border border-border bg-surface sm:grid-cols-2 lg:col-span-8 [&>li]:border-border max-sm:[&>li:not(:last-child)]:border-b sm:[&>li:nth-child(odd):not(:last-child)]:border-r sm:[&>li:nth-child(-n+2):nth-last-child(n+3)]:border-b">
                {items.map((service) => (
                  <li key={service.slug}>
                    <ServiceCard service={service} />
                  </li>
                ))}
              </ul>
            </Container>
          </section>
        );
      })}

      <FinalCta
        title="¿Tienes un proyecto en mente?"
        description="Cuéntanos qué necesitas y te enviaremos una propuesta con alcance, tiempos y costos."
        action={{ label: "Solicitar cotización", href: "/solicitar-cotizacion" }}
        secondaryAction={{ label: "Agendar diagnóstico", href: "/agendar-diagnostico" }}
      />
    </>
  );
}
