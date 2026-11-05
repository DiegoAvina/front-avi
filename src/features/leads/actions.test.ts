import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { submitContact } = await import("./actions");

const valid = {
  name: "Ana López",
  email: "ana@empresa.mx",
  phone: "",
  company: "",
  consent: true,
  website: "",
  subject: "proyecto",
  message: "Queremos automatizar nuestro proceso de compras.",
};

describe("submitContact (Server Action)", () => {
  it("valida en el servidor aunque el navegador se haya saltado la validación", async () => {
    const result = await submitContact({ ...valid, email: "no-es-correo", consent: false });
    expect(result.status).toBe("invalid");
    if (result.status === "invalid") {
      expect(result.fieldErrors.email).toEqual(["Ingresa un correo electrónico válido."]);
      expect(result.fieldErrors.consent).toBeDefined();
    }
  });

  it("rechaza datos que no son un objeto", async () => {
    expect((await submitContact("texto")).status).toBe("invalid");
    expect((await submitContact(null)).status).toBe("invalid");
  });

  it("rechaza en silencio cuando el honeypot viene lleno", async () => {
    expect((await submitContact({ ...valid, website: "spam" })).status).toBe("rejected");
  });

  it("rechaza envíos demasiado rápidos", async () => {
    expect((await submitContact({ ...valid, startedAt: Date.now() })).status).toBe("rejected");
  });

  it("no simula éxito: informa que el envío aún no está habilitado", async () => {
    const result = await submitContact({ ...valid, startedAt: Date.now() - 10_000 });
    expect(result.status).toBe("unavailable");
  });
});
