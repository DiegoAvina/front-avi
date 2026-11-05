import "server-only";
import { headers } from "next/headers";
import { leadEndpoints, toApiPayload, toFormErrors } from "./api-payload";
import { leadSchemas, type LeadData, type LeadKind } from "./schemas";

export type DeliveryResult =
  | { delivered: true }
  | { delivered: false; reason: "not_configured" | "rate_limited" | "failed" }
  | { delivered: false; reason: "invalid"; fieldErrors: Record<string, string[]> };

/** Tiempo máximo de espera por intento. */
const TIMEOUT_MS = 8000;

/** Un reintento ante fallas de red o errores 5xx; la llave de idempotencia evita duplicados. */
const MAX_ATTEMPTS = 2;

/**
 * Entrega la solicitud a Laravel (docs/01-arquitectura.md §3):
 * POST servidor-a-servidor con la llave de servicio, la IP y el navegador
 * del visitante y una llave de idempotencia.
 *
 * Si `API_URL` o `API_SERVICE_KEY` no están configuradas, NO simula éxito:
 * informa que el canal no está configurado.
 */
export async function deliverLead<K extends LeadKind>(kind: K, data: LeadData<K>): Promise<DeliveryResult> {
  const baseUrl = process.env.API_URL?.trim().replace(/\/$/, "");
  const serviceKey = process.env.API_SERVICE_KEY?.trim();
  if (!baseUrl || !serviceKey) return { delivered: false, reason: "not_configured" };

  const incoming = await headers();
  const requestHeaders: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-Service-Key": serviceKey,
    "Idempotency-Key": data.submissionId ?? crypto.randomUUID(),
  };
  const clientIp = incoming.get("x-forwarded-for")?.split(",")[0]?.trim() || incoming.get("x-real-ip")?.trim();
  if (clientIp) requestHeaders["X-Client-IP"] = clientIp;
  const userAgent = incoming.get("user-agent");
  if (userAgent) requestHeaders["X-Client-User-Agent"] = userAgent.slice(0, 500);

  const url = `${baseUrl}/api/v1/${leadEndpoints[kind]}`;
  const body = JSON.stringify(toApiPayload(data));

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let response: Response;
    try {
      response = await fetch(url, {
        method: "POST",
        headers: requestHeaders,
        body,
        cache: "no-store",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch {
      if (attempt < MAX_ATTEMPTS) continue;
      return { delivered: false, reason: "failed" };
    }

    if (response.ok) return { delivered: true };
    if (response.status === 429) return { delivered: false, reason: "rate_limited" };
    if (response.status === 422) {
      const json = (await response.json().catch(() => null)) as { errors?: unknown } | null;
      const knownFields = Object.keys(leadSchemas[kind].shape);
      return { delivered: false, reason: "invalid", fieldErrors: toFormErrors(json?.errors, knownFields) };
    }
    if (response.status >= 500 && attempt < MAX_ATTEMPTS) continue;

    // 401 (llave incorrecta) u otro error: es un problema de configuración o del
    // servidor, no del visitante. Se registra sin datos personales.
    console.error(`[leads] Laravel respondió ${response.status} al enviar ${kind}.`);
    return { delivered: false, reason: "failed" };
  }

  return { delivered: false, reason: "failed" };
}
