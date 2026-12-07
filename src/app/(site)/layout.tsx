import { Suspense } from "react";
import { connection } from "next/server";
import { ChatLauncher } from "@/components/chatbot/chat-launcher";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { SiteStatusView } from "@/components/site-status/site-status-view";
import { getSiteSettings } from "@/lib/content";

/**
 * Layout del sitio público. Si el panel puso el sitio en un modo distinto de
 * "En línea", todas las rutas muestran solo la vista de estado.
 */
/**
 * Con el sitio fuera de línea no se renderiza el contenido de las páginas, así
 * que en rutas como /productos/[slug] lo único que depende de la URL sería
 * generateMetadata(), y Next 16 rechaza el build ("blocking-prerender-metadata").
 * Este marcador vacío declara la ruta como dinámica a propósito.
 */
async function DynamicMarker() {
  await connection();
  return null;
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();

  if (settings.status.mode !== "live") {
    return (
      <>
        <SiteStatusView settings={settings} />
        <Suspense>
          <DynamicMarker />
        </Suspense>
      </>
    );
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
      <ChatLauncher />
    </>
  );
}
