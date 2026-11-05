import { Info } from "lucide-react";
import { Container } from "@/components/layout/container";
import { ProductCard } from "@/components/cards/product-card";
import { FinalCta } from "@/components/shared/final-cta";
import { PageHero } from "@/components/shared/page-hero";
import { getProducts } from "@/lib/content";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Productos digitales",
  description:
    "Aplicaciones modulares en desarrollo para pequeñas y medianas empresas: inventarios, asistencia, mantenimiento, gestión documental, CRM, gastos, proveedores y órdenes de trabajo.",
  path: "/productos",
});

export default async function ProductsPage() {
  const products = await getProducts();
  const allInDevelopment = products.length > 0 && products.every((product) => product.status === "in_development");

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Productos", href: "/productos" }]}
        eyebrow="Productos digitales"
        title="Aplicaciones para ordenar la operación de tu empresa."
        description="Estamos desarrollando una línea de aplicaciones modulares, fáciles de implementar y con suscripción accesible para pequeñas y medianas empresas."
        primaryAction={{ label: "Unirme al acceso anticipado", href: "/solicitar-demo" }}
      />

      <section aria-labelledby="catalogo-title" className="py-16 sm:py-20">
        <Container>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <h2 id="catalogo-title" className="type-h2">
              Catálogo
            </h2>
            {allInDevelopment && (
              <p className="flex max-w-2xl items-start gap-3 rounded-lg border border-border bg-surface p-4 text-sm leading-relaxed text-body">
                <Info className="mt-0.5 size-4 shrink-0 text-secondary" aria-hidden="true" />
                <span>
                  Todos nuestros productos se encuentran <strong className="font-semibold text-foreground">en desarrollo</strong>.
                  Las funcionalidades descritas corresponden al alcance previsto y pueden ajustarse. Únete al acceso anticipado
                  para conocerlos antes de su lanzamiento e influir en su diseño.
                </span>
              </p>
            )}
          </div>

          <ul className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {products.map((product) => (
              <li key={product.slug}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <FinalCta
        title="¿Necesitas algo que no está en el catálogo?"
        description="Desarrollamos software a medida cuando un producto estándar no cubre tu operación."
        action={{ label: "Hablemos de tu proyecto", href: "/contacto" }}
        secondaryAction={{ label: "Ver desarrollo a medida", href: "/servicios/desarrollo-software" }}
      />
    </>
  );
}
