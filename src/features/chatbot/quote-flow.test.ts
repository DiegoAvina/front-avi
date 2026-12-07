import { describe, expect, it } from "vitest";
import { budgetOptions } from "@/features/leads/options";
import { quoteSchema } from "@/features/leads/schemas";
import {
  firstInvalidStep,
  matchOption,
  nextStep,
  quoteSteps,
  validateStepValue,
  whatsappLink,
  whatsappQuoteMessage,
  type QuoteDraft,
} from "./quote-flow";

const serviceOptions = [
  { value: "desarrollo-web", label: "Desarrollo web" },
  { value: "no-definido", label: "Aún no lo tengo definido" },
];
const steps = quoteSteps(serviceOptions);

const completeDraft: QuoteDraft = {
  service: "desarrollo-web",
  budget: "100k-300k",
  timeline: "1-3-meses",
  message: "Necesitamos un portal para que nuestros clientes consulten sus pedidos.",
  name: "Ana López",
  company: "Comercial del Norte",
  email: "ana@empresa.mx",
  phone: "",
};

describe("flujo de cotización", () => {
  it("pregunta los campos en orden y omite los ya respondidos", () => {
    expect(nextStep({}, steps)?.id).toBe("service");
    expect(nextStep({ service: "desarrollo-web" }, steps)?.id).toBe("budget");
    expect(nextStep(completeDraft, steps)).toBeNull();
  });

  it("produce datos que el esquema del formulario de cotización acepta", () => {
    const result = quoteSchema.safeParse({ ...completeDraft, consent: true, website: "" });
    expect(result.success).toBe(true);
  });

  it("reconoce una opción escrita por el visitante", () => {
    expect(matchOption(budgetOptions, "por definir")?.value).toBe("por-definir");
    expect(matchOption(serviceOptions, "desarrollo WEB")?.value).toBe("desarrollo-web");
    expect(matchOption(serviceOptions, "contabilidad")).toBeUndefined();
  });

  it("valida cada respuesta con los mismos mensajes que el formulario", () => {
    expect(validateStepValue("email", "ana@")).toEqual({ ok: false, error: "Ingresa un correo electrónico válido." });
    expect(validateStepValue("message", "Una app")).toEqual({ ok: false, error: "Debe tener al menos 30 caracteres." });
    expect(validateStepValue("phone", "")).toEqual({ ok: true, value: "" });
    expect(validateStepValue("name", "  Ana López ")).toEqual({ ok: true, value: "Ana López" });
  });

  it("regresa al primer campo que el servidor rechazó", () => {
    expect(firstInvalidStep({ form: ["x"], service: ["Selecciona el servicio que te interesa."] })).toEqual({
      id: "service",
      error: "Selecciona el servicio que te interesa.",
    });
    expect(firstInvalidStep({ form: ["x"] })).toBeNull();
  });
});

describe("aviso por WhatsApp", () => {
  it("arma el enlace con el resumen legible de la cotización", () => {
    const href = whatsappLink("+52 (55) 1234-5678", whatsappQuoteMessage(completeDraft, serviceOptions));
    expect(href).toMatch(/^https:\/\/wa\.me\/525512345678\?text=/);
    const text = decodeURIComponent(href!.split("text=")[1]);
    expect(text).toContain("• Servicio: Desarrollo web");
    expect(text).toContain("• Presupuesto: $100,000 a $300,000 MXN");
    expect(text).not.toContain("Teléfono");
  });

  it("no genera enlace si no hay número configurado", () => {
    expect(whatsappLink(undefined, "Hola")).toBeUndefined();
  });
});
