import { notFound } from "next/navigation";
import { Info } from "lucide-react";
import { Container } from "@/components/layout/container";
import { ProductPreview } from "@/components/cards/product-preview";
import { ContentSection, HighlightGrid } from "@/components/shared/content-blocks";
import { FinalCta } from "@/components/shared/final-cta";
import { PageHero } from "@/components/shared/page-hero";
import { RelatedProducts } from "@/components/shared/related-content";
import { RichText } from "@/components/shared/rich-text";
import { StatusBadge } from "@/components/shared/status-badge";
import { getProduct, getProducts } from "@/lib/content";
import { productStatusCta } from "@/lib/content-labels";
import { getDemoHref, getProductHref } from "@/lib/routes";
import { buildMetadata } from "@/lib/metadata";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps<"/productos/[slug]">) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};
  return buildMetadata({
    title: product.name,
    description: `${product.tagline} ${product.description}`,
    path: getProductHref(slug),
    seo: product.seo,
  });
}

export default async function ProductPage({ params }: PageProps<"/productos/[slug]">) {
  const { slug } = await params;
  const [product, products] = await Promise.all([getProduct(slug), getProducts()]);
  if (!product) notFound();

  const discontinued = product.status === "discontinued";
  const inDevelopment = product.status === "in_development" || product.status === "beta";
  const related = products
    .filter((item) => item.slug !== product.slug)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 3)
    .map((item) => item.slug);

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: "Productos", href: "/productos" },
          { label: product.name, href: getProductHref(slug) },
        ]}
        eyebrow={product.category}
        meta={<StatusBadge status={product.status} />}
        title={product.name}
        description={`${product.tagline} ${product.description}`}
        primaryAction={{ label: productStatusCta[product.status], href: getDemoHref(product.slug) }}
        secondaryAction={{ label: "Ver todos los productos", href: "/productos" }}
        aside={
          <div className="rounded-2xl border border-border bg-surface p-3 shadow-sm sm:p-4">
            <ProductPreview product={product} />
          </div>
        }
      />

      {discontinued && (
        <Container className="pt-10">
          <p className="flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-4 text-sm leading-relaxed text-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-body" aria-hidden="true" />
            <span>
              <strong className="font-semibold">Producto descontinuado.</strong> Ya no se comercializa. Si lo necesitas, te
              orientamos sobre alternativas o desarrollo a medida.
            </span>
          </p>
        </Container>
      )}

      {inDevelopment && (
        <Container className="pt-10">
          <p className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/5 p-4 text-sm leading-relaxed text-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
            <span>
              <strong className="font-semibold">Producto en desarrollo.</strong> Aún no está disponible comercialmente. Los
              módulos descritos corresponden al alcance previsto y pueden cambiar. Con el acceso anticipado podrás conocerlo
              antes de su lanzamiento y compartir las necesidades de tu empresa.
            </span>
          </p>
        </Container>
      )}

      <section aria-labelledby="problemas-title" className="py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow mb-3">Para quién es</p>
            <h2 id="problemas-title" className="type-h2">
              Problemas que resuelve.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-body">{product.audience}</p>
          </div>
          <ul className="space-y-3 lg:col-span-7">
            {product.problems.map((problem) => (
              <li key={problem} className="rounded-xl border border-border bg-surface p-5 leading-relaxed text-foreground">
                {problem}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {product.bodyHtml && (
        <ContentSection id="detalle-title" eyebrow="Descripción" title="Conoce el producto.">
          <RichText html={product.bodyHtml} />
        </ContentSection>
      )}

      <ContentSection
        id="modulos-title"
        eyebrow={inDevelopment ? "Alcance previsto" : "Módulos"}
        title={inDevelopment ? "Módulos en desarrollo." : "Módulos incluidos."}
        tone="surface"
      >
        <HighlightGrid items={product.modules} columns={4} />
      </ContentSection>

      <RelatedProducts id="otros-productos" eyebrow="Catálogo" title="Otros productos" slugs={related} />

      <FinalCta
        title={inDevelopment ? "Conócelo antes de su lanzamiento." : "Agenda una demostración."}
        description={
          inDevelopment
            ? "Únete a la lista de acceso anticipado y te contactaremos cuando haya una versión disponible para tu empresa."
            : "Te mostramos el producto con casos de uso de tu industria."
        }
        action={{ label: productStatusCta[product.status], href: getDemoHref(product.slug) }}
        secondaryAction={{ label: "Prefiero algo a medida", href: "/servicios/desarrollo-software" }}
      />
    </>
  );
}
