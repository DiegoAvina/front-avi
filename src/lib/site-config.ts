/**
 * Configuración de marca y contacto.
 * Todos los valores provienen de variables de entorno: el nombre comercial
 * aún no está definido y no debe quedar fijo en el código.
 * Si un dato de contacto no está configurado, la interfaz lo omite.
 */

function optional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export const siteConfig = {
  brandName: optional(process.env.NEXT_PUBLIC_BRAND_NAME) ?? "BRAND_NAME",
  url: (optional(process.env.NEXT_PUBLIC_SITE_URL) ?? "http://localhost:3000").replace(/\/$/, ""),
  locale: "es_MX",
  defaultDescription:
    "Desarrollo de software, automatización de procesos y soluciones IT para empresas en México.",
  contact: {
    email: optional(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
    phone: optional(process.env.NEXT_PUBLIC_CONTACT_PHONE),
    whatsapp: optional(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER),
    city: optional(process.env.NEXT_PUBLIC_CONTACT_CITY),
  },
  /** Datos del responsable para el aviso de privacidad (LFPDPPP). */
  legal: {
    name: optional(process.env.NEXT_PUBLIC_LEGAL_NAME),
    address: optional(process.env.NEXT_PUBLIC_LEGAL_ADDRESS),
    privacyEmail: optional(process.env.NEXT_PUBLIC_PRIVACY_EMAIL),
    lastUpdated: optional(process.env.NEXT_PUBLIC_PRIVACY_LAST_UPDATED),
  },
  social: {
    linkedin: optional(process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN),
    facebook: optional(process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK),
    instagram: optional(process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM),
    youtube: optional(process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE),
  },
} as const;

export type SiteConfig = typeof siteConfig;

/** Construye un enlace de WhatsApp con mensaje prellenado, o `undefined` si no hay número. */
export function whatsappHref(message: string): string | undefined {
  const number = siteConfig.contact.whatsapp?.replace(/\D/g, "");
  if (!number) return undefined;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
