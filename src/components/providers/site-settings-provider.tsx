"use client";

import { createContext, useContext } from "react";

/**
 * Datos públicos de la configuración del sitio que necesitan los componentes
 * del cliente (p. ej. el correo alternativo en los mensajes de los
 * formularios). El layout los obtiene de la API y los pasa aquí.
 */
export type ClientSiteSettings = {
  brandName: string;
  contactEmail?: string;
};

const SiteSettingsContext = createContext<ClientSiteSettings>({ brandName: "" });

export function SiteSettingsProvider({ value, children }: { value: ClientSiteSettings; children: React.ReactNode }) {
  return <SiteSettingsContext value={value}>{children}</SiteSettingsContext>;
}

export function useSiteSettings(): ClientSiteSettings {
  return useContext(SiteSettingsContext);
}
