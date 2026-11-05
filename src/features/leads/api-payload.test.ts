import { describe, expect, it } from "vitest";
import { toApiPayload, toFormErrors } from "./api-payload";

describe("toApiPayload", () => {
  it("convierte los nombres de campo y omite campos internos y vacíos", () => {
    expect(
      toApiPayload({
        name: "Ana",
        email: "ana@empresa.mx",
        phone: "",
        company: "Empresa",
        consent: true,
        website: "",
        startedAt: 123,
        submissionId: "abcdefghijklmnop",
        topic: "automatizacion",
        contactMethod: "videollamada",
        availability: undefined,
        message: "Mensaje",
      } as never),
    ).toEqual({
      name: "Ana",
      email: "ana@empresa.mx",
      company: "Empresa",
      consent: true,
      topic: "automatizacion",
      contact_method: "videollamada",
      message: "Mensaje",
    });
  });
});

describe("toFormErrors", () => {
  it("devuelve los errores con los nombres del formulario", () => {
    expect(
      toFormErrors({ company_size: ["Inválido"], email: ["Correo inválido"], utm: ["No permitido"] }, ["companySize", "email"]),
    ).toEqual({ companySize: ["Inválido"], email: ["Correo inválido"], form: ["No permitido"] });
  });

  it("ignora respuestas sin errores válidos", () => {
    expect(toFormErrors(null, ["email"])).toEqual({});
    expect(toFormErrors({ email: "texto" }, ["email"])).toEqual({});
  });
});
