import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () =>
    new Headers({ "x-forwarded-for": "203.0.113.10, 10.0.0.1", "user-agent": "Mozilla/5.0 (Pruebas)" }),
}));

const { deliverLead } = await import("./delivery");
const { submitDemo } = await import("./actions");

const demo = {
  name: "Ana López",
  email: "ana@empresa.mx",
  phone: "55 1234 5678",
  company: "Empresa",
  consent: true as const,
  website: "",
  startedAt: Date.now() - 10_000,
  submissionId: "b6f2c1d0-9a4e-4c4a-8f1e-1234567890ab",
  product: "inventarios",
  companySize: "11-50",
  role: "",
  message: "",
};

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("deliverLead", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv("API_URL", "http://api.test/");
    vi.stubEnv("API_SERVICE_KEY", "llave-de-prueba");
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    fetchMock.mockReset();
  });

  it("no simula éxito si la API no está configurada", async () => {
    vi.stubEnv("API_URL", "");

    expect(await deliverLead("demo", demo as never)).toEqual({ delivered: false, reason: "not_configured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("envía a Laravel con llave de servicio, IP del visitante e idempotencia", async () => {
    fetchMock.mockResolvedValue(jsonResponse(201, { success: true }));

    expect(await deliverLead("demo", demo as never)).toEqual({ delivered: true });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://api.test/api/v1/demo-requests");
    expect(init.method).toBe("POST");
    expect(init.headers).toMatchObject({
      "X-Service-Key": "llave-de-prueba",
      "X-Client-IP": "203.0.113.10",
      "X-Client-User-Agent": "Mozilla/5.0 (Pruebas)",
      "Idempotency-Key": demo.submissionId,
    });
    expect(JSON.parse(init.body)).toEqual({
      name: "Ana López",
      email: "ana@empresa.mx",
      phone: "55 1234 5678",
      company: "Empresa",
      consent: true,
      product: "inventarios",
      company_size: "11-50",
    });
  });

  it("reintenta una vez con la misma llave ante un error del servidor", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(503, { success: false })).mockResolvedValueOnce(jsonResponse(201, { success: true }));

    expect(await deliverLead("demo", demo as never)).toEqual({ delivered: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][1].headers["Idempotency-Key"]).toBe(fetchMock.mock.calls[1][1].headers["Idempotency-Key"]);
  });

  it("reintenta ante una falla de red y reporta falla si persiste", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    expect(await deliverLead("demo", demo as never)).toEqual({ delivered: false, reason: "failed" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("traduce los errores de validación de Laravel a los campos del formulario", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(422, {
        success: false,
        errors: { company_size: ["Selecciona una opción válida."], idempotency_key: ["No válida."] },
      }),
    );

    expect(await deliverLead("demo", demo as never)).toEqual({
      delivered: false,
      reason: "invalid",
      fieldErrors: { companySize: ["Selecciona una opción válida."], form: ["No válida."] },
    });
  });

  it("informa el límite de envíos sin reintentar", async () => {
    fetchMock.mockResolvedValue(jsonResponse(429, { success: false }));

    expect(await deliverLead("demo", demo as never)).toEqual({ delivered: false, reason: "rate_limited" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("trata una llave rechazada (401) como falla de configuración", async () => {
    fetchMock.mockResolvedValue(jsonResponse(401, { success: false }));

    expect(await deliverLead("demo", demo as never)).toEqual({ delivered: false, reason: "failed" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  describe("submitDemo (Server Action)", () => {
    it("responde éxito cuando Laravel registra la solicitud", async () => {
      fetchMock.mockResolvedValue(jsonResponse(201, { success: true }));
      expect(await submitDemo(demo)).toEqual({ status: "success" });
    });

    it("muestra en el campo un error que solo detecta el backend", async () => {
      fetchMock.mockResolvedValue(jsonResponse(422, { success: false, errors: { product: ["Selecciona una opción válida."] } }));
      expect(await submitDemo(demo)).toEqual({ status: "invalid", fieldErrors: { product: ["Selecciona una opción válida."] } });
    });

    it("no muestra como error de campo uno que el formulario no tiene", async () => {
      fetchMock.mockResolvedValue(jsonResponse(422, { success: false, errors: { idempotency_key: ["No válida."] } }));
      expect(await submitDemo(demo)).toEqual({ status: "failed" });
    });

    it("informa el límite de envíos", async () => {
      fetchMock.mockResolvedValue(jsonResponse(429, { success: false }));
      expect(await submitDemo(demo)).toEqual({ status: "rate_limited" });
    });

    it("rechaza una llave de idempotencia con formato inválido", async () => {
      const result = await submitDemo({ ...demo, submissionId: "corta" });
      expect(result.status).toBe("invalid");
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });
});
