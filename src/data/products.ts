import type { Product, ProductStatus } from "@/types/content";

/**
 * Catálogo de productos propios.
 * Todos se encuentran en desarrollo: se comunican como tales y su llamado
 * a la acción es la lista de acceso anticipado, no una compra o demo.
 */
export const products: Product[] = [
  {
    slug: "inventarios",
    name: "Gestión de inventarios",
    category: "Operaciones",
    tagline: "Existencias claras en todos tus almacenes.",
    description:
      "Controla entradas, salidas y transferencias entre almacenes con alertas de stock mínimo y trazabilidad por lote.",
    features: ["Multialmacén", "Alertas de stock mínimo", "Kardex por producto", "Lectura de código de barras"],
    status: "in_development",
    icon: "boxes",
    featured: true,
  },
  {
    slug: "asistencia-personal",
    name: "Asistencia y personal",
    category: "Recursos humanos",
    tagline: "Registro de asistencia sin hojas de cálculo.",
    description:
      "Registra entradas y salidas, gestiona incidencias, vacaciones y permisos, y genera reportes listos para nómina.",
    features: ["Registro desde móvil", "Incidencias y permisos", "Turnos y horarios", "Reportes para nómina"],
    status: "in_development",
    icon: "users",
    featured: true,
  },
  {
    slug: "mantenimiento",
    name: "Gestión de mantenimiento",
    category: "Operaciones",
    tagline: "Mantenimiento preventivo, no reactivo.",
    description:
      "Planifica mantenimientos preventivos, registra correctivos y conoce el historial y costo de cada equipo.",
    features: ["Calendario preventivo", "Historial por equipo", "Órdenes de servicio", "Costos de mantenimiento"],
    status: "in_development",
    icon: "wrench",
    featured: true,
  },
  {
    slug: "gestion-documental",
    name: "Gestión documental",
    category: "Administración",
    tagline: "Documentos y aprobaciones en un solo flujo.",
    description:
      "Centraliza documentos, define flujos de aprobación y conserva el historial de versiones y firmas.",
    features: ["Flujos de aprobación", "Control de versiones", "Permisos por área", "Búsqueda de texto completo"],
    status: "in_development",
    icon: "file-check",
    featured: true,
  },
  {
    slug: "crm",
    name: "CRM comercial",
    category: "Ventas",
    tagline: "Cada oportunidad, con seguimiento.",
    description:
      "Organiza prospectos, oportunidades y actividades comerciales para que ningún seguimiento se pierda.",
    features: ["Embudo de ventas", "Agenda de seguimientos", "Cotizaciones", "Reportes por vendedor"],
    status: "in_development",
    icon: "contact",
  },
  {
    slug: "control-gastos",
    name: "Control de gastos",
    category: "Finanzas",
    tagline: "Gastos comprobados y autorizados a tiempo.",
    description:
      "Solicitudes de gasto, comprobación con XML de CFDI y autorizaciones por nivel con visibilidad por centro de costo.",
    features: ["Comprobación con CFDI", "Autorizaciones por nivel", "Centros de costo", "Reembolsos"],
    status: "in_development",
    icon: "wallet",
  },
  {
    slug: "proveedores",
    name: "Gestión de proveedores",
    category: "Compras",
    tagline: "Proveedores evaluados y documentados.",
    description:
      "Alta, documentación y evaluación de proveedores con historial de compras y vencimiento de documentos.",
    features: ["Expediente digital", "Evaluación de desempeño", "Vencimiento de documentos", "Historial de compras"],
    status: "in_development",
    icon: "truck",
  },
  {
    slug: "ordenes-trabajo",
    name: "Órdenes de trabajo",
    category: "Operaciones",
    tagline: "Del levantamiento al cierre, sin perder el hilo.",
    description:
      "Crea, asigna y da seguimiento a órdenes de trabajo con evidencia fotográfica y firma de conformidad.",
    features: ["Asignación a técnicos", "Evidencia fotográfica", "Firma de conformidad", "Tiempos de atención"],
    status: "in_development",
    icon: "clipboard-list",
  },
];

export const productStatusLabel: Record<ProductStatus, string> = {
  in_development: "En desarrollo",
  beta: "Beta privada",
  available: "Disponible",
};

export const productStatusCta: Record<ProductStatus, string> = {
  in_development: "Unirme al acceso anticipado",
  beta: "Solicitar acceso a la beta",
  available: "Solicitar demostración",
};

export function getProductHref(slug: string): string {
  return `/productos/${slug}`;
}
