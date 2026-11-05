"use server";

import { deliverLead } from "./delivery";
import { leadSchemas, type LeadKind } from "./schemas";
import { MIN_FILL_TIME_MS, type LeadActionResult } from "./types";

/**
 * Valida en el servidor (la entrada se trata como no confiable aunque ya
 * se haya validado en el navegador) y entrega la solicitud.
 */
async function submitLead(kind: LeadKind, input: unknown): Promise<LeadActionResult> {
  const parsed = leadSchemas[kind].safeParse(input);

  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "form");
      (fieldErrors[field] ??= []).push(issue.message);
    }
    // Un honeypot lleno se trata como bot, sin revelar el motivo.
    if (fieldErrors.website) return { status: "rejected" };
    return { status: "invalid", fieldErrors };
  }

  const { startedAt } = parsed.data;
  if (startedAt !== undefined && Date.now() - startedAt < MIN_FILL_TIME_MS) {
    return { status: "rejected" };
  }

  const result = await deliverLead(kind, parsed.data);
  if (result.delivered) return { status: "success" };

  switch (result.reason) {
    case "not_configured":
      return { status: "unavailable" };
    case "rate_limited":
      return { status: "rate_limited" };
    case "invalid":
      // El backend es la autoridad: un error en un campo que el formulario no
      // muestra (p. ej. un producto que dejó de publicarse) se informa como falla.
      return Object.keys(result.fieldErrors).some((field) => field !== "form")
        ? { status: "invalid", fieldErrors: result.fieldErrors }
        : { status: "failed" };
    case "failed":
      return { status: "failed" };
  }
}

export async function submitContact(input: unknown) {
  return submitLead("contact", input);
}

export async function submitQuote(input: unknown) {
  return submitLead("quote", input);
}

export async function submitDemo(input: unknown) {
  return submitLead("demo", input);
}

export async function submitDiagnostic(input: unknown) {
  return submitLead("diagnostic", input);
}
