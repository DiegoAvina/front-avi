import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { SiteSettingsProvider } from "@/components/providers/site-settings-provider";
import { getSiteSettings } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

/**
 * Metadata global desde la configuración del panel (marca y SEO global).
 */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const brandName = settings.brandName;

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: settings.seo.title ?? `${brandName} · Soluciones IT y productos digitales para empresas`,
      template: `%s · ${brandName}`,
    },
    description: settings.seo.description ?? settings.description,
    applicationName: brandName,
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      siteName: brandName,
      ...(settings.seo.image && { images: [{ url: settings.seo.image }] }),
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#102A43",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSiteSettings();

  return (
    <html lang="es-MX" className={`${inter.variable} ${manrope.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <SiteSettingsProvider value={{ brandName: settings.brandName, contactEmail: settings.contact.email }}>
          {children}
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
