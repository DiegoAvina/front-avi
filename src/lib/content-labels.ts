import type { ProductStatus, ServiceGroup } from "@/types/content";

/** Textos de interfaz asociados a valores del contenido. */

export const productStatusLabel: Record<ProductStatus, string> = {
  in_development: "En desarrollo",
  beta: "Beta privada",
  available: "Disponible",
  discontinued: "Descontinuado",
};

export const productStatusCta: Record<ProductStatus, string> = {
  in_development: "Unirme al acceso anticipado",
  beta: "Solicitar acceso a la beta",
  available: "Solicitar demostración",
  discontinued: "Hablar con un asesor",
};

export const serviceGroupLabel: Record<ServiceGroup, string> = {
  software: "Software & Development",
  automation_ai: "Automation & AI",
  infrastructure: "IT Infrastructure",
};
