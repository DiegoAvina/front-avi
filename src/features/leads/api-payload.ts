import type { LeadData, LeadKind } from "./schemas";

/**
 * Traducción entre los formularios (camelCase) y la API de Laravel
 * (snake_case). Ver docs/06-api-reference.md.
 */

export const leadEndpoints: Record<LeadKind, string> = {
  contact: "contact-messages",
  quote: "quote-requests",
  demo: "demo-requests",
  diagnostic: "diagnostic-requests",
};

/** Campos de la API cuyo nombre difiere del formulario. */
const apiToFormField: Record<string, string> = {
  company_size: "companySize",
  contact_method: "contactMethod",
};

const formToApiField: Record<string, string> = Object.fromEntries(
  Object.entries(apiToFormField).map(([api, form]) => [form, api]),
);

/** Campos que solo usa el frontend y nunca se envían al backend. */
const clientOnlyFields = new Set(["website", "startedAt", "submissionId"]);

/** Cuerpo JSON para Laravel: solo datos validados, sin campos internos ni vacíos. */
export function toApiPayload<K extends LeadKind>(data: LeadData<K>): Record<string, unknown> {
  const payload: Record<string, unknown> = {};

  for (const [field, value] of Object.entries(data)) {
    if (clientOnlyFields.has(field) || value === undefined || value === "") continue;
    payload[formToApiField[field] ?? field] = value;
  }

  return payload;
}

/**
 * Errores de validación de Laravel (`errors`) con los nombres de campo del
 * formulario. Los campos que el formulario no conoce se agrupan en `form`.
 */
export function toFormErrors(errors: unknown, knownFields: readonly string[]): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  if (!errors || typeof errors !== "object") return result;

  for (const [apiField, messages] of Object.entries(errors as Record<string, unknown>)) {
    if (!Array.isArray(messages)) continue;
    const mapped = apiToFormField[apiField] ?? apiField;
    const field = knownFields.includes(mapped) ? mapped : "form";
    (result[field] ??= []).push(...messages.filter((message): message is string => typeof message === "string"));
  }

  return result;
}
