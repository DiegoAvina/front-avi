import type { ChatTopic } from "@/features/chatbot/knowledge";
import { getFormCatalog, getProducts, getServices, getSiteSettings, getSolutions } from "@/lib/content";
import { productStatusLabel } from "@/lib/content-labels";
import { getProductHref, getServiceHref, getSolutionHref } from "@/lib/routes";
import { ChatWidget } from "./chat-widget";

/**
 * Asistente flotante del sitio. Carga en el servidor el catálogo publicado y
 * los datos de contacto del panel, y los entrega al widget del navegador.
 */
export async function ChatLauncher() {
  const [settings, services, products, solutions, catalog] = await Promise.all([
    getSiteSettings(),
    getServices(),
    getProducts(),
    getSolutions(),
    getFormCatalog(),
  ]);

  const topics: ChatTopic[] = [
    ...services.map((service) => ({
      kind: "service" as const,
      slug: service.slug,
      name: service.name,
      summary: service.summary,
      href: getServiceHref(service.slug),
    })),
    ...solutions.map((solution) => ({
      kind: "solution" as const,
      slug: solution.slug,
      name: solution.name,
      summary: solution.summary,
      href: getSolutionHref(solution.slug),
    })),
    ...products.map((product) => ({
      kind: "product" as const,
      slug: product.slug,
      name: product.name,
      // Un producto que no está disponible nunca se presenta como tal.
      summary:
        product.status === "available" ? product.tagline : `${product.tagline} (${productStatusLabel[product.status].toLowerCase()})`,
      href: getProductHref(product.slug),
    })),
  ];

  return (
    <ChatWidget
      brandName={settings.brandName}
      contactEmail={settings.contact.email}
      whatsappNumber={settings.contact.whatsapp}
      topics={topics}
      serviceOptions={catalog.services}
    />
  );
}
