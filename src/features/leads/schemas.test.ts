import { describe, expect, it } from "vitest";
import { contactSchema, demoSchema, diagnosticSchema, quoteSchema } from "./schemas";

const base = {
  name: "Ana López",
  email: "ana@empresa.mx",
  phone: "",
  company: "",
  consent: true as const,
  website: "",
};

function errorsOf(result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) {
  return Object.fromEntries((result.error?.issues ?? []).map((issue) => [String(issue.path[0]), issue.message]));
}

describe("contactSchema", () => {
  const valid = { ...base, subject: "proyecto", message: "Queremos automatizar nuestro proceso de compras." };

  it("acepta una solicitud válida", () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
  });

  it("exige el consentimiento del aviso de privacidad", () => {
    const result = contactSchema.safeParse({ ...valid, consent: false });
    expect(errorsOf(result).consent).toBe("Debes aceptar el aviso de privacidad para continuar.");
  });

  it("rechaza correos inválidos con un mensaje en español", () => {
    const result = contactSchema.safeParse({ ...valid, email: "ana@" });
    expect(errorsOf(result).email).toBe("Ingresa un correo electrónico válido.");
  });

  it("pide el correo cuando está vacío", () => {
    const result = contactSchema.safeParse({ ...valid, email: "  " });
    expect(errorsOf(result).email).toBe("Ingresa tu correo electrónico.");
  });

  it("exige un mensaje con longitud mínima", () => {
    const result = contactSchema.safeParse({ ...valid, message: "Hola" });
    expect(errorsOf(result).message).toBe("Debe tener al menos 20 caracteres.");
  });

  it("solo acepta temas de la lista", () => {
    const result = contactSchema.safeParse({ ...valid, subject: "inventado" });
    expect(errorsOf(result).subject).toBe("Selecciona un tema.");
  });

  it("rechaza el honeypot lleno", () => {
    expect(contactSchema.safeParse({ ...valid, website: "https://spam.example" }).success).toBe(false);
  });

  it.each(["5512345678", "55 1234 5678", "+52 55 1234 5678", "(55) 1234-5678", ""])(
    "acepta el teléfono %s",
    (phone) => {
      expect(contactSchema.safeParse({ ...valid, phone }).success).toBe(true);
    },
  );

  it.each(["12345", "55-1234-567", "teléfono"])("rechaza el teléfono %s", (phone) => {
    expect(errorsOf(contactSchema.safeParse({ ...valid, phone })).phone).toBe("Ingresa un teléfono de 10 dígitos.");
  });

  it("recorta espacios en los textos", () => {
    const result = contactSchema.parse({ ...valid, name: "  Ana López  " });
    expect(result.name).toBe("Ana López");
  });
});

describe("quoteSchema", () => {
  const valid = {
    ...base,
    company: "Empresa SA de CV",
    service: "desarrollo-software",
    budget: "100k-300k",
    timeline: "1-3-meses",
    message: "Necesitamos un sistema para controlar órdenes de compra y aprobaciones.",
  };

  it("acepta una cotización válida", () => {
    expect(quoteSchema.safeParse(valid).success).toBe(true);
  });

  it("exige la empresa con un único mensaje claro", () => {
    const result = quoteSchema.safeParse({ ...valid, company: "" });
    const companyIssues = result.error?.issues.filter((issue) => issue.path[0] === "company") ?? [];
    expect(companyIssues.map((issue) => issue.message)).toEqual(["Ingresa el nombre de tu empresa."]);
  });

  // El catálogo vive en Laravel: aquí solo se valida el formato del slug.
  // Que el servicio exista y esté publicado lo valida el backend (422 en el mismo campo).
  it("exige un servicio con formato de slug válido", () => {
    expect(quoteSchema.safeParse({ ...valid, service: "" }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, service: "Servicio Falso" }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, service: "../admin" }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, service: "no-definido" }).success).toBe(true);
  });
});

describe("demoSchema", () => {
  const valid = { ...base, company: "Comercial del Norte", product: "crm", companySize: "11-50", role: "", message: "" };

  it("acepta una solicitud válida con campos opcionales vacíos", () => {
    expect(demoSchema.safeParse(valid).success).toBe(true);
  });

  it("exige un producto con formato de slug válido", () => {
    expect(errorsOf(demoSchema.safeParse({ ...valid, product: "" })).product).toBe("Selecciona el producto que te interesa.");
    expect(errorsOf(demoSchema.safeParse({ ...valid, product: "<script>" })).product).toBe(
      "Selecciona el producto que te interesa.",
    );
  });
});

describe("diagnosticSchema", () => {
  const valid = {
    ...base,
    company: "Logística Central",
    topic: "integraciones",
    contactMethod: "videollamada",
    availability: "Martes por la mañana",
    message: "Nuestro ERP y la tienda en línea no comparten inventario.",
  };

  it("acepta una solicitud válida", () => {
    expect(diagnosticSchema.safeParse(valid).success).toBe(true);
  });

  it("exige el método de contacto", () => {
    const { contactMethod: _omit, ...rest } = valid;
    void _omit;
    expect(errorsOf(diagnosticSchema.safeParse(rest)).contactMethod).toBe("Selecciona cómo prefieres reunirte.");
  });
});
