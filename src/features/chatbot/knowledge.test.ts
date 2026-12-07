import { describe, expect, it } from "vitest";
import { answerFreeText, findTopics, type ChatKnowledge, type ChatTopic } from "./knowledge";

const topics: ChatTopic[] = [
  {
    kind: "service",
    slug: "desarrollo-web",
    name: "Desarrollo web",
    summary: "Sitios y sistemas web a la medida.",
    href: "/servicios/desarrollo-web",
  },
  {
    kind: "service",
    slug: "automatizacion-de-procesos",
    name: "Automatización de procesos",
    summary: "Eliminamos tareas manuales y repetitivas.",
    href: "/servicios/automatizacion-de-procesos",
  },
  {
    kind: "product",
    slug: "inventarios",
    name: "Control de inventarios",
    summary: "Existencias en tiempo real (en desarrollo)",
    href: "/productos/inventarios",
  },
];

const knowledge: ChatKnowledge = { topics };

describe("findTopics", () => {
  it("encuentra un servicio aunque cambie la forma de la palabra y falten acentos", () => {
    expect(findTopics("¿Pueden automatizar nuestros procesos?", topics).map((topic) => topic.slug)).toEqual([
      "automatizacion-de-procesos",
    ]);
  });

  it("no relaciona palabras genéricas con ningún tema", () => {
    expect(findTopics("quiero información para mi empresa", topics)).toEqual([]);
  });
});

describe("answerFreeText", () => {
  it("ofrece iniciar la cotización con el servicio mencionado preseleccionado", () => {
    const reply = answerFreeText("¿Cuánto cuesta el desarrollo web?", knowledge);
    expect(reply.quickReplies?.[0]).toEqual({
      label: "Empezar cotización",
      action: { type: "start-quote", serviceSlug: "desarrollo-web" },
    });
  });

  it("explica un tema del catálogo y enlaza a su página", () => {
    const reply = answerFreeText("Me interesa el control de inventarios", knowledge);
    expect(reply.text).toContain("Control de inventarios");
    expect(reply.links).toEqual([{ label: "Ver Control de inventarios", href: "/productos/inventarios" }]);
  });

  it("dirige una solicitud de demo del producto mencionado", () => {
    const reply = answerFreeText("quiero una demo de inventarios", knowledge);
    expect(reply.links?.[0]?.href).toBe("/solicitar-demo?producto=inventarios");
  });

  it("ofrece hablar con una persona cuando lo piden", () => {
    const reply = answerFreeText("quiero hablar con un asesor", knowledge);
    expect(reply.quickReplies?.[0]?.action).toEqual({ type: "contact" });
  });

  it("responde con el menú cuando no entiende la pregunta", () => {
    const reply = answerFreeText("asdf qwerty", knowledge);
    expect(reply.text).toContain("No estoy seguro");
    expect(reply.quickReplies?.map((option) => option.action.type)).toEqual(["start-quote", "show-catalog", "contact"]);
  });
});
