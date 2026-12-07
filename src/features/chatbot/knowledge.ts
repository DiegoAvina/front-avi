/**
 * Asistente del sitio sin IA: responde con reglas y con el catálogo publicado.
 *
 * `answerFreeText` es el único punto que interpreta texto libre. Para conectar
 * un modelo de lenguaje más adelante basta con reemplazar esta función (o
 * llamarla como respaldo) sin tocar el flujo de cotización ni la interfaz.
 */

export type ChatTopicKind = "service" | "product" | "solution";

/** Elemento publicado del catálogo que el asistente puede explicar. */
export type ChatTopic = {
  kind: ChatTopicKind;
  slug: string;
  name: string;
  summary: string;
  href: string;
};

export type ChatKnowledge = {
  topics: ChatTopic[];
};

export type ChatLink = { label: string; href: string };

/** Acciones generales que el visitante puede elegir con un botón. */
export type ChatAction =
  | { type: "start-quote"; serviceSlug?: string }
  | { type: "show-catalog" }
  | { type: "contact" }
  | { type: "menu" };

export type QuickReply<TAction = ChatAction> = { label: string; action: TAction };

export type ChatReply = {
  text: string;
  links?: ChatLink[];
  quickReplies?: QuickReply[];
};

export const mainMenu: QuickReply[] = [
  { label: "Quiero cotizar un proyecto", action: { type: "start-quote" } },
  { label: "¿Qué servicios ofrecen?", action: { type: "show-catalog" } },
  { label: "Hablar con una persona", action: { type: "contact" } },
];

const kindLabel: Record<ChatTopicKind, string> = {
  service: "Servicio",
  product: "Producto",
  solution: "Solución",
};

/** Minúsculas, sin acentos y sin signos, para comparar texto libre. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9ñ]+/g, " ")
    .trim();
}

const intents = {
  quote: ["cotiz", "presupuesto", "precio", "costo", "cuanto cuesta", "cuanto sale", "tarifa"],
  demo: ["demo", "demostracion"],
  diagnostic: ["diagnostico", "asesoria", "orientacion", "consultoria"],
  contact: ["whatsapp", "hablar", "humano", "persona", "asesor", "telefono", "llamar", "llamada", "contacto", "correo", "email"],
  greeting: ["hola", "buenas", "buenos dias", "buen dia", "que tal", "hey"],
  thanks: ["gracias", "muchas gracias", "perfecto", "excelente"],
} as const;

function hasIntent(normalized: string, keywords: readonly string[]): boolean {
  const padded = ` ${normalized} `;
  return keywords.some((keyword) => padded.includes(` ${keyword}`));
}

/** Palabras demasiado comunes para identificar un tema del catálogo. */
const STOPWORDS = new Set([
  "para", "como", "quiero", "queremos", "necesito", "necesitamos", "tienen", "ustedes", "sobre", "informacion",
  "empresa", "negocio", "hacen", "pueden", "puedo", "mucho", "algo", "tengo", "tenemos", "ayuda", "ayudar",
  "servicio", "servicios", "producto", "productos", "solucion", "soluciones", "favor", "gustaria", "saber",
]);

/** Raíz aproximada: compara los primeros 5 caracteres ("automatizar" ≈ "automatización"). */
const stem = (word: string): string => word.slice(0, 5);

function significantStems(text: string): string[] {
  return normalize(text)
    .split(" ")
    .filter((word) => word.length >= 4 && !STOPWORDS.has(word))
    .map(stem);
}

/** Temas del catálogo mencionados en el texto, del más al menos relevante. */
export function findTopics(text: string, topics: ChatTopic[], limit = 3): ChatTopic[] {
  const query = new Set(significantStems(text));
  if (query.size === 0) return [];

  return topics
    .map((topic) => {
      const nameStems = new Set(significantStems(`${topic.name} ${topic.slug.replace(/-/g, " ")}`));
      const summaryStems = new Set(significantStems(topic.summary));
      let score = 0;
      for (const word of query) {
        if (nameStems.has(word)) score += 3;
        else if (summaryStems.has(word)) score += 1;
      }
      return { topic, score };
    })
    .filter(({ score }) => score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ topic }) => topic);
}

/** Responde una pregunta escrita libremente por el visitante. */
export function answerFreeText(text: string, knowledge: ChatKnowledge): ChatReply {
  const normalized = normalize(text);
  const topics = findTopics(text, knowledge.topics);
  const service = topics.find((topic) => topic.kind === "service");
  const product = topics.find((topic) => topic.kind === "product");

  if (hasIntent(normalized, intents.quote)) {
    return {
      text: service
        ? `Con gusto preparamos una cotización de ${service.name}. Te haré unas preguntas rápidas (toma un par de minutos).`
        : "Cada proyecto se cotiza según su alcance, así que no manejamos precios fijos. Te haré unas preguntas rápidas para preparar una propuesta a tu medida.",
      quickReplies: [
        { label: "Empezar cotización", action: { type: "start-quote", serviceSlug: service?.slug } },
        { label: "Mejor hablar con una persona", action: { type: "contact" } },
      ],
    };
  }

  if (hasIntent(normalized, intents.demo)) {
    return {
      text: product
        ? `Podemos mostrarte ${product.name} en una demostración.`
        : "Podemos mostrarte nuestros productos en una demostración guiada.",
      links: [
        {
          label: "Solicitar demostración",
          href: product ? `/solicitar-demo?producto=${encodeURIComponent(product.slug)}` : "/solicitar-demo",
        },
      ],
      quickReplies: mainMenu,
    };
  }

  if (hasIntent(normalized, intents.diagnostic)) {
    return {
      text: "Si aún no tienes claro qué necesitas, un diagnóstico es el mejor primer paso: revisamos tu operación y te proponemos por dónde empezar.",
      links: [{ label: "Agendar diagnóstico", href: "/agendar-diagnostico" }],
      quickReplies: mainMenu,
    };
  }

  if (topics.length > 0) {
    const [first] = topics;
    return {
      text:
        topics.length === 1
          ? `${first.name}: ${first.summary}`
          : `Esto es lo que encontré relacionado con tu pregunta:\n${topics.map((topic) => `• ${topic.name} (${kindLabel[topic.kind].toLowerCase()}): ${topic.summary}`).join("\n")}`,
      links: topics.map((topic) => ({ label: `Ver ${topic.name}`, href: topic.href })),
      quickReplies: [
        { label: "Cotizar esto", action: { type: "start-quote", serviceSlug: service?.slug } },
        { label: "Hablar con una persona", action: { type: "contact" } },
      ],
    };
  }

  if (hasIntent(normalized, intents.contact)) {
    return { text: "Claro, te comparto cómo contactarnos.", quickReplies: [{ label: "Ver opciones de contacto", action: { type: "contact" } }] };
  }

  if (hasIntent(normalized, intents.thanks)) {
    return { text: "¡Con gusto! ¿Te ayudo con algo más?", quickReplies: mainMenu };
  }

  if (hasIntent(normalized, intents.greeting)) {
    return { text: "¡Hola! ¿En qué te puedo ayudar?", quickReplies: mainMenu };
  }

  return {
    text: "No estoy seguro de haber entendido. Puedo ayudarte a cotizar un proyecto, mostrarte lo que ofrecemos o ponerte en contacto con nuestro equipo.",
    quickReplies: mainMenu,
  };
}
