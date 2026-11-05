import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { MAX_SIGNATURE_AGE_SECONDS, verifyRevalidationRequest } from "./verify";

const secret = "secreto-de-prueba";
const now = 1_800_000_000;
const body = JSON.stringify({ tags: ["products", "solutions"] });

/** Firma igual que Laravel: HMAC-SHA256 de "timestamp.cuerpo". */
function sign(payload: string, timestamp: number, key = secret) {
  return `sha256=${createHmac("sha256", key).update(`${timestamp}.${payload}`).digest("hex")}`;
}

const valid = { secret, signature: sign(body, now), timestamp: String(now), body, now };

describe("verifyRevalidationRequest", () => {
  it("acepta una petición firmada correctamente", () => {
    expect(verifyRevalidationRequest(valid)).toEqual({ ok: true, tags: ["products", "solutions"] });
  });

  it("no hace nada si el secreto no está configurado", () => {
    expect(verifyRevalidationRequest({ ...valid, secret: "" })).toMatchObject({ ok: false, status: 503 });
  });

  it("rechaza firmas de otro secreto o alteradas", () => {
    expect(verifyRevalidationRequest({ ...valid, signature: sign(body, now, "otro") })).toMatchObject({ ok: false, status: 401 });
    expect(verifyRevalidationRequest({ ...valid, signature: null })).toMatchObject({ ok: false, status: 401 });
    expect(verifyRevalidationRequest({ ...valid, signature: "sha256=zz" })).toMatchObject({ ok: false, status: 401 });
  });

  it("rechaza un cuerpo modificado después de firmar", () => {
    const tampered = JSON.stringify({ tags: ["settings"] });
    expect(verifyRevalidationRequest({ ...valid, body: tampered })).toMatchObject({ ok: false, status: 401 });
  });

  it("rechaza firmas vencidas o del futuro (repetición)", () => {
    const old = now - MAX_SIGNATURE_AGE_SECONDS - 1;
    expect(verifyRevalidationRequest({ ...valid, timestamp: String(old), signature: sign(body, old) })).toMatchObject({ status: 401 });

    const future = now + MAX_SIGNATURE_AGE_SECONDS + 1;
    expect(verifyRevalidationRequest({ ...valid, timestamp: String(future), signature: sign(body, future) })).toMatchObject({ status: 401 });

    expect(verifyRevalidationRequest({ ...valid, timestamp: "no-es-numero" })).toMatchObject({ status: 401 });
  });

  it("solo acepta etiquetas conocidas", () => {
    for (const payload of [JSON.stringify({ tags: ["leads"] }), JSON.stringify({ tags: [] }), JSON.stringify({}), "no-json"]) {
      expect(verifyRevalidationRequest({ ...valid, body: payload, signature: sign(payload, now) })).toMatchObject({ ok: false, status: 400 });
    }
  });

  it("elimina etiquetas repetidas", () => {
    const payload = JSON.stringify({ tags: ["products", "products"] });
    expect(verifyRevalidationRequest({ ...valid, body: payload, signature: sign(payload, now) })).toEqual({ ok: true, tags: ["products"] });
  });
});
