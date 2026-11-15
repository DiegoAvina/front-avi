import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { WhatsAppButton } from "@/components/shared/whatsapp-button";
import { SiteStatusView } from "@/components/site-status/site-status-view";
import { getSiteSettings } from "@/lib/content";

/**
 * Layout del sitio público. Si el panel puso el sitio en un modo distinto de
 * "En línea", todas las rutas muestran solo la vista de estado.
 */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();

  if (settings.status.mode !== "live") {
    return <SiteStatusView settings={settings} />;
  }

  return (
    <>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
      >
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
