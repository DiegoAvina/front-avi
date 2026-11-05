import { createHmac, timingSafeEqual } from "node:crypto";
import { CACHE_TAGS, type CacheTag } from "@/lib/cache-tags";

/** Antigüedad máxima aceptada de una firma, en segundos (evita repeticiones). */
export const MAX_SIGNATURE_AGE_SECONDS = 300;

export type VerificationResult =
  | { ok: true; tags: CacheTag[] }
  | { ok: false; status: 400 | 401 | 503; error: string };

/**
 * Verifica la petición de revalidación firmada por Laravel
 * (`App\Jobs\RevalidateFrontendContent`):
 * `X-Revalidate-Signature: sha256=HMAC_SHA256(timestamp + "." + cuerpo, secreto)`.
 */
export function verifyRevalidationRequest(input: {
  secret: string | undefined;
  signature: string | null;
  timestamp: string | null;
  body: string;
  now?: number;
}): VerificationResult {
  const secret = input.secret?.trim();
  if (!secret) return { ok: false, status: 503, error: "Revalidación no configurada." };

  const timestamp = Number(input.timestamp);
  const now = input.now ?? Math.floor(Date.now() / 1000);
  if (!Number.isInteger(timestamp) || Math.abs(now - timestamp) > MAX_SIGNATURE_AGE_SECONDS) {
    return { ok: false, status: 401, error: "Firma vencida o sin marca de tiempo." };
  }

  const provided = input.signature?.replace(/^sha256=/, "") ?? "";
  const expected = createHmac("sha256", secret).update(`${input.timestamp}.${input.body}`).digest("hex");
  const providedBuffer = Buffer.from(provided, "hex");
  const expectedBuffer = Buffer.from(expected, "hex");

  if (providedBuffer.length !== expectedBuffer.length || !timingSafeEqual(providedBuffer, expectedBuffer)) {
    return { ok: false, status: 401, error: "Firma inválida." };
  }

  let payload: unknown;
  try {
    payload = JSON.parse(input.body);
  } catch {
    return { ok: false, status: 400, error: "Cuerpo inválido." };
  }

  const tags = (payload as { tags?: unknown })?.tags;
  if (!Array.isArray(tags) || tags.length === 0 || !tags.every((tag) => (CACHE_TAGS as readonly string[]).includes(tag))) {
    return { ok: false, status: 400, error: "Etiquetas inválidas." };
  }

  return { ok: true, tags: [...new Set(tags as CacheTag[])] };
}
