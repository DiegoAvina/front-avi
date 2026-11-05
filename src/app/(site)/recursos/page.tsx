import Link from "next/link";
import { BookOpen, FileText, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/shared/page-hero";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Recursos",
  description: "Guías y artículos sobre digitalización, automatización e infraestructura tecnológica para empresas.",
  path: "/recursos",
});

/**
 * Los artículos se administrarán desde el panel (Filament) y se leerán de la API
 * en la fase 4. Mientras no existan publicaciones, se muestra un estado vacío honesto.
 */
const plannedCategories = [
  {
    icon: BookOpen,
    title: "Guías prácticas",
    description: "Cómo evaluar, planear e implementar proyectos de digitalización en tu empresa.",
  },
  {
    icon: Lightbulb,
    title: "Tecnología para el negocio",
    description: "Automatización, inteligencia artificial e integraciones explicadas en términos de negocio.",
  },
  {
    icon: FileText,
    title: "Infraestructura y seguridad",
    description: "Buenas prácticas de respaldo, ciberseguridad y continuidad operativa.",
  },
];

export default function ResourcesPage() {
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Recursos", href: "/recursos" }]}
        eyebrow="Recursos"
        title="Conocimiento para tomar mejores decisiones tecnológicas."
        description="Un espacio con guías y artículos para directivos y equipos que buscan mejorar su operación con tecnología."
      />

      <section aria-labelledby="publicaciones-title" className="py-16 sm:py-20">
        <Container>
          <div className="rounded-2xl border border-dashed border-input bg-surface px-6 py-14 text-center sm:px-12">
            <h2 id="publicaciones-title" className="text-2xl font-bold">
              Próximamente publicaremos nuestros primeros artículos
            </h2>
            <p className="mx-auto mt-4 max-w-xl leading-relaxed text-body">
              Estamos preparando contenido sobre los temas que más preocupan a las empresas al digitalizarse. Mientras tanto,
              si tienes una pregunta específica, con gusto te orientamos.
            </p>
            <Button asChild className="mt-8">
              <Link href="/contacto">Hacer una consulta</Link>
            </Button>
          </div>

          <h2 className="mt-16 text-xl font-bold">Temas que abordaremos</h2>
          <ul className="mt-6 grid gap-5 md:grid-cols-3">
            {plannedCategories.map(({ icon: CategoryIcon, title, description }) => (
              <li key={title} className="rounded-xl border border-border bg-surface p-6">
                <CategoryIcon className="size-6 text-secondary" aria-hidden="true" strokeWidth={1.75} />
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-2 leading-relaxed text-body">{description}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
