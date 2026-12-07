import { budgetOptions, timelineOptions, type Option } from "@/features/leads/options";
import { quoteSchema } from "@/features/leads/schemas";
import { normalize } from "./knowledge";

/**
 * Flujo de cotización del asistente: pregunta los mismos campos que el
 * formulario de /solicitar-cotizacion, los valida con el mismo esquema y
 * al final se envía con la misma Server Action (`submitQuote`).
 */

export type QuoteStepId = "service" | "budget" | "timeline" | "message" | "name" | "company" | "email" | "phone";

export type QuoteDraft = Partial<Record<QuoteStepId, string>>;

export type QuoteStep = {
  id: QuoteStepId;
  prompt: string;
  options?: readonly Option[];
  optional?: boolean;
  inputType?: "text" | "email" | "tel";
  placeholder?: string;
};

export const QUOTE_STEP_IDS: readonly QuoteStepId[] = ["service", "budget", "timeline", "message", "name", "company", "email", "phone"];

export function quoteSteps(serviceOptions: readonly Option[]): QuoteStep[] {
  return [
    { id: "service", prompt: "¿Qué servicio te interesa?", options: serviceOptions },
    { id: "budget", prompt: "¿Qué presupuesto estimado tienes en mente?", options: budgetOptions },
    { id: "timeline", prompt: "¿Cuándo te gustaría comenzar?", options: timelineOptions },
    {
      id: "message",
      prompt:
        "Cuéntame sobre tu proyecto: ¿qué problema quieres resolver, quiénes lo usarían y con qué sistemas trabajas hoy? (mínimo 30 caracteres)",
      placeholder: "Describe tu proyecto…",
    },
    { id: "name", prompt: "¿Cuál es tu nombre completo?", placeholder: "Nombre y apellido" },
    { id: "company", prompt: "¿Cómo se llama tu empresa?", placeholder: "Empresa" },
    { id: "email", prompt: "¿A qué correo te enviamos la propuesta?", inputType: "email", placeholder: "correo@empresa.com" },
    {
      id: "phone",
      prompt: "¿Algún teléfono de contacto? Es opcional (10 dígitos).",
      inputType: "tel",
      optional: true,
      placeholder: "55 1234 5678",
    },
  ];
}

/** Siguiente pregunta pendiente, o `null` si ya se tienen todos los datos. */
export function nextStep(draft: QuoteDraft, steps: readonly QuoteStep[]): QuoteStep | null {
  return steps.find((step) => draft[step.id] === undefined) ?? null;
}

/** Opción que corresponde a lo que el visitante escribió (valor o etiqueta). */
export function matchOption(options: readonly Option[], text: string): Option | undefined {
  const query = normalize(text);
  if (!query) return undefined;
  return (
    options.find((option) => normalize(option.label) === query || option.value === text.trim()) ??
    options.find((option) => normalize(option.label).includes(query))
  );
}

export type StepValidation = { ok: true; value: string } | { ok: false; error: string };

/** Valida una respuesta con el mismo esquema que el formulario de cotización. */
export function validateStepValue(stepId: QuoteStepId, value: string): StepValidation {
  const result = quoteSchema.shape[stepId].safeParse(value);
  if (result.success) return { ok: true, value: String(result.data ?? "") };
  return { ok: false, error: result.error.issues[0]?.message ?? "Revisa este dato." };
}

const labelOf = (options: readonly Option[], value: string | undefined): string =>
  options.find((option) => option.value === value)?.label ?? value ?? "";

/** Resumen legible de la cotización, para revisarla antes de enviarla. */
export function summarizeQuote(draft: QuoteDraft, serviceOptions: readonly Option[]): string {
  return [
    `• Servicio: ${labelOf(serviceOptions, draft.service)}`,
    `• Presupuesto: ${labelOf(budgetOptions, draft.budget)}`,
    `• Inicio: ${labelOf(timelineOptions, draft.timeline)}`,
    `• Nombre: ${draft.name ?? ""}`,
    `• Empresa: ${draft.company ?? ""}`,
    `• Correo: ${draft.email ?? ""}`,
    ...(draft.phone ? [`• Teléfono: ${draft.phone}`] : []),
    `• Proyecto: ${draft.message ?? ""}`,
  ].join("\n");
}

/** Mensaje prellenado para avisar por WhatsApp de la cotización enviada. */
export function whatsappQuoteMessage(draft: QuoteDraft, serviceOptions: readonly Option[]): string {
  return `Hola, acabo de solicitar una cotización desde su sitio web:\n${summarizeQuote(draft, serviceOptions)}`;
}

/** Enlace de WhatsApp con mensaje, o `undefined` si no hay número configurado. */
export function whatsappLink(number: string | undefined, message: string): string | undefined {
  const digits = number?.replace(/\D/g, "");
  if (!digits) return undefined;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Primer campo del flujo con error devuelto por el servidor. */
export function firstInvalidStep(fieldErrors: Record<string, string[] | undefined>): { id: QuoteStepId; error: string } | null {
  for (const id of QUOTE_STEP_IDS) {
    const error = fieldErrors[id]?.[0];
    if (error) return { id, error };
  }
  return null;
}
