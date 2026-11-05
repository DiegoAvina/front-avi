import { z } from "zod";
import {
  budgetOptions,
  companySizeOptions,
  contactMethodOptions,
  contactSubjectOptions,
  optionValues,
  timelineOptions,
} from "./options";

/**
 * Esquemas de validación compartidos entre el navegador (React Hook Form)
 * y el servidor (Server Action). Laravel vuelve a validar con Form Requests
 * equivalentes: la validación del backend es la autoridad.
 */

/**
 * Elemento del catálogo (servicio, producto o solución). Aquí solo se valida
 * el formato del slug; que exista y esté publicado lo valida Laravel, y su
 * error se muestra en el mismo campo.
 */
const catalogSlug = (message: string) =>
  z
    .string({ error: message })
    .trim()
    .min(1, { error: message, abort: true })
    .max(180, { error: message })
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { error: message });

const requiredText = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    // `abort` evita que un campo vacío reporte también el error de longitud mínima.
    .min(1, { error: `Ingresa ${label}.`, abort: true })
    .min(min, { error: `Debe tener al menos ${min} caracteres.` })
    .max(max, { error: `Debe tener como máximo ${max} caracteres.` });

const optionalText = (max: number) =>
  z.string().trim().max(max, { error: `Debe tener como máximo ${max} caracteres.` }).optional().or(z.literal(""));

const choice = <T extends [string, ...string[]]>(values: T, message: string) =>
  z.enum(values, { error: message });

/** Teléfono opcional: 10 dígitos nacionales, con lada internacional opcional (+52). */
const phoneSchema = z
  .string()
  .trim()
  .refine(
    (value) => {
      if (value === "") return true;
      const digits = value.replace(/[\s()-]/g, "");
      return /^(\+?52)?\d{10}$/.test(digits);
    },
    { error: "Ingresa un teléfono de 10 dígitos." },
  )
  .optional();

const baseFields = {
  name: requiredText("tu nombre", 2, 120),
  email: z
    .string()
    .trim()
    .min(1, { error: "Ingresa tu correo electrónico." })
    .max(160, { error: "El correo es demasiado largo." })
    .pipe(z.email({ error: "Ingresa un correo electrónico válido." })),
  phone: phoneSchema,
  company: optionalText(160),
  consent: z.literal(true, { error: "Debes aceptar el aviso de privacidad para continuar." }),
  /** Honeypot: los usuarios reales no lo ven; debe llegar vacío. */
  website: z.string().max(0).optional().or(z.literal("")),
  /** Marca de tiempo en que se mostró el formulario (anti-bots). */
  startedAt: z.number().int().nonnegative().optional(),
  /**
   * Identificador único del envío, generado en el navegador. Se usa como llave
   * de idempotencia en Laravel: un reintento no duplica la solicitud.
   */
  submissionId: z
    .string()
    .regex(/^[A-Za-z0-9_-]{16,100}$/)
    .optional(),
};

export const contactSchema = z.object({
  ...baseFields,
  subject: choice(optionValues(contactSubjectOptions), "Selecciona un tema."),
  message: requiredText("tu mensaje", 20, 2000),
});

export const quoteSchema = z.object({
  ...baseFields,
  company: requiredText("el nombre de tu empresa", 2, 160),
  service: catalogSlug("Selecciona el servicio que te interesa."),
  budget: choice(optionValues(budgetOptions), "Selecciona un rango de presupuesto."),
  timeline: choice(optionValues(timelineOptions), "Selecciona cuándo te gustaría comenzar."),
  message: requiredText("una descripción del proyecto", 30, 3000),
});

export const demoSchema = z.object({
  ...baseFields,
  company: requiredText("el nombre de tu empresa", 2, 160),
  product: catalogSlug("Selecciona el producto que te interesa."),
  companySize: choice(optionValues(companySizeOptions), "Selecciona el tamaño de tu empresa."),
  role: optionalText(120),
  message: optionalText(1500),
});

export const diagnosticSchema = z.object({
  ...baseFields,
  company: requiredText("el nombre de tu empresa", 2, 160),
  topic: catalogSlug("Selecciona el tema del diagnóstico."),
  contactMethod: choice(optionValues(contactMethodOptions), "Selecciona cómo prefieres reunirte."),
  availability: optionalText(300),
  message: requiredText("una breve descripción de la situación", 20, 2000),
});

export const leadSchemas = {
  contact: contactSchema,
  quote: quoteSchema,
  demo: demoSchema,
  diagnostic: diagnosticSchema,
} as const;

export type LeadKind = keyof typeof leadSchemas;
export type LeadInput<K extends LeadKind> = z.input<(typeof leadSchemas)[K]>;
export type LeadData<K extends LeadKind> = z.output<(typeof leadSchemas)[K]>;

export type ContactInput = LeadInput<"contact">;
export type QuoteInput = LeadInput<"quote">;
export type DemoInput = LeadInput<"demo">;
export type DiagnosticInput = LeadInput<"diagnostic">;
