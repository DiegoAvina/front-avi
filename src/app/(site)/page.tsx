import type { Metadata } from "next";
import { HeroSplit } from "@/components/home/hero-split";
import {
  CapabilitiesSection,
  IndustriesSection,
  MethodologySection,
  ProblemsSection,
  ProductsSection,
  ServicesSection,
} from "@/components/home/sections";
import { FinalCta } from "@/components/shared/final-cta";
import { capabilities, problems, processStages } from "@/data/home";
import { getIndustries, getProducts, getServices } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [products, services, industries] = await Promise.all([getProducts(), getServices(), getIndustries()]);
  const featuredProducts = products.filter((product) => product.featured);

  return (
    <>
      <HeroSplit
        eyebrow="Soluciones IT para empresas"
        title="Convertimos desafíos empresariales en soluciones tecnológicas."
        description="Desarrollamos software, automatizamos procesos y diseñamos soluciones IT que ayudan a las empresas a trabajar mejor, optimizar recursos y crecer."
        primaryAction={{ label: "Explorar soluciones", href: "/soluciones" }}
        secondaryAction={{ label: "Hablemos de tu proyecto", href: "/contacto" }}
        highlights={["Software a medida", "Automatización e IA", "Infraestructura y soporte"]}
      />
      <CapabilitiesSection capabilities={capabilities} />
      <ProblemsSection problems={problems} />
      <ProductsSection products={featuredProducts} />
      <ServicesSection services={services} />
      <IndustriesSection industries={industries} />
      <MethodologySection stages={processStages} />
      <FinalCta
        title="El siguiente paso de tu empresa comienza con una buena solución."
        description="Cuéntanos qué quieres resolver. Te ayudamos a definir el alcance y la mejor forma de lograrlo."
        action={{ label: "Hablemos de tu proyecto", href: "/contacto" }}
        secondaryAction={{ label: "Solicitar cotización", href: "/solicitar-cotizacion" }}
      />
    </>
  );
}
