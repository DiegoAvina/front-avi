"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Bot, Loader2, MessageCircle, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  answerFreeText,
  mainMenu,
  type ChatAction,
  type ChatLink,
  type ChatTopic,
  type QuickReply,
} from "@/features/chatbot/knowledge";
import {
  firstInvalidStep,
  matchOption,
  nextStep,
  quoteSteps,
  summarizeQuote,
  validateStepValue,
  whatsappLink,
  whatsappQuoteMessage,
  type QuoteDraft,
  type QuoteStep,
} from "@/features/chatbot/quote-flow";
import { submitQuote } from "@/features/leads/actions";
import type { Option } from "@/features/leads/options";
import { cn } from "@/lib/utils";

type ChatWidgetProps = {
  brandName: string;
  contactEmail?: string;
  whatsappNumber?: string;
  topics: ChatTopic[];
  serviceOptions: Option[];
};

type WidgetAction = ChatAction | { type: "option"; value: string } | { type: "skip" } | { type: "cancel-quote" };

type Message = { id: number; from: "bot" | "user"; text: string; links?: ChatLink[] };

type Phase = "chat" | "collecting" | "review" | "sending";

/**
 * Asistente flotante: responde dudas con el catálogo publicado y guía al
 * visitante para iniciar una cotización, que se envía con la misma Server
 * Action que el formulario (validación, anti-bots e idempotencia incluidos).
 */
export function ChatWidget({ brandName, contactEmail, whatsappNumber, topics, serviceOptions }: ChatWidgetProps) {
  const steps = useMemo(() => quoteSteps(serviceOptions), [serviceOptions]);
  const knowledge = useMemo(() => ({ topics }), [topics]);

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: 0,
      from: "bot",
      text: `¡Hola! Soy el asistente de ${brandName}. Puedo resolver tus dudas sobre nuestros servicios o ayudarte a iniciar una cotización.`,
    },
  ]);
  const [quickReplies, setQuickReplies] = useState<QuickReply<WidgetAction>[]>(mainMenu);
  const [phase, setPhase] = useState<Phase>("chat");
  const [draft, setDraft] = useState<QuoteDraft>({});
  const [consent, setConsent] = useState(false);
  const [input, setInput] = useState("");

  const nextId = useRef(1);
  const startedAt = useRef<number | undefined>(undefined);
  const submissionId = useRef<string | undefined>(undefined);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  const currentStep: QuoteStep | null = phase === "collecting" ? nextStep(draft, steps) : null;

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, phase]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    launcherRef.current?.focus();
  }

  function push(from: Message["from"], text: string, links?: ChatLink[]) {
    const id = nextId.current++;
    setMessages((previous) => [...previous, { id, from, text, links }]);
  }

  /** Hace la siguiente pregunta pendiente o pasa a la revisión final. */
  function askNext(updated: QuoteDraft) {
    const step = nextStep(updated, steps);
    if (!step) {
      setPhase("review");
      setQuickReplies([]);
      push("bot", `Este es el resumen de tu solicitud:\n${summarizeQuote(updated, serviceOptions)}\n\n¿La enviamos?`);
      return;
    }
    setPhase("collecting");
    push("bot", step.prompt);
    setQuickReplies([
      ...(step.options ?? []).map((option) => ({ label: option.label, action: { type: "option" as const, value: option.value } })),
      ...(step.optional ? [{ label: "Omitir", action: { type: "skip" as const } }] : []),
      { label: "Cancelar cotización", action: { type: "cancel-quote" as const } },
    ]);
  }

  function startQuote(serviceSlug?: string) {
    const initial: QuoteDraft = serviceSlug && serviceOptions.some((option) => option.value === serviceSlug) ? { service: serviceSlug } : {};
    startedAt.current = Date.now();
    submissionId.current = newSubmissionId();
    setConsent(false);
    setDraft(initial);
    askNext(initial);
  }

  function answerStep(step: QuoteStep, raw: string) {
    const value = step.options ? (matchOption(step.options, raw)?.value ?? "") : raw;
    if (step.options && !value) {
      push("bot", "Elige una de las opciones de abajo, por favor.");
      return;
    }
    const validation = validateStepValue(step.id, value);
    if (!validation.ok) {
      push("bot", validation.error);
      return;
    }
    const updated = { ...draft, [step.id]: validation.value };
    setDraft(updated);
    askNext(updated);
  }

  function showContact() {
    const links: ChatLink[] = [];
    const whatsapp = whatsappLink(whatsappNumber, "Hola, me gustaría recibir información sobre sus soluciones.");
    if (whatsapp) links.push({ label: "Escribir por WhatsApp", href: whatsapp });
    if (contactEmail) links.push({ label: `Escribir a ${contactEmail}`, href: `mailto:${contactEmail}` });
    links.push({ label: "Ir a la página de contacto", href: "/contacto" });
    push("bot", "Puedes hablar directamente con nuestro equipo por cualquiera de estos medios:", links);
    setQuickReplies(mainMenu);
  }

  function showCatalog() {
    const services = topics.filter((topic) => topic.kind === "service");
    push(
      "bot",
      services.length > 0
        ? `Estos son nuestros servicios:\n${services.map((topic) => `• ${topic.name}`).join("\n")}\n\nEscríbeme sobre cualquiera y te cuento más.`
        : "Te comparto nuestro catálogo:",
      [
        { label: "Ver servicios", href: "/servicios" },
        { label: "Ver soluciones", href: "/soluciones" },
        { label: "Ver productos", href: "/productos" },
      ],
    );
    setQuickReplies(mainMenu);
  }

  function runAction(action: WidgetAction) {
    switch (action.type) {
      case "start-quote":
        return startQuote(action.serviceSlug);
      case "show-catalog":
        return showCatalog();
      case "contact":
        return showContact();
      case "menu":
        push("bot", "¿En qué más te puedo ayudar?");
        return setQuickReplies(mainMenu);
      case "option":
      case "skip":
        if (currentStep) answerStep(currentStep, action.type === "skip" ? "" : action.value);
        return;
      case "cancel-quote":
        setPhase("chat");
        setDraft({});
        push("bot", "Listo, cancelé la cotización. ¿Te ayudo con algo más?");
        return setQuickReplies(mainMenu);
    }
  }

  function handleQuickReply(reply: QuickReply<WidgetAction>) {
    push("user", reply.label);
    runAction(reply.action);
  }

  function handleSubmitText(event: React.FormEvent) {
    event.preventDefault();
    const text = input.trim();
    if (!text || phase === "sending") return;
    setInput("");
    push("user", text);

    if (currentStep) {
      answerStep(currentStep, text);
      return;
    }
    if (phase === "review") {
      push("bot", "Revisa el resumen y usa el botón «Enviar solicitud», o cancela si quieres empezar de nuevo.");
      return;
    }

    const reply = answerFreeText(text, knowledge);
    push("bot", reply.text, reply.links);
    setQuickReplies(reply.quickReplies ?? mainMenu);
  }

  async function sendQuote() {
    if (!consent) return;
    setPhase("sending");
    try {
      const result = await submitQuote({
        ...draft,
        consent: true,
        website: "",
        startedAt: startedAt.current,
        submissionId: submissionId.current,
      });

      switch (result.status) {
        case "success": {
          const whatsapp = whatsappLink(whatsappNumber, whatsappQuoteMessage(draft, serviceOptions));
          push(
            "bot",
            "¡Listo! Recibimos tu solicitud de cotización. Nuestro equipo la revisará y te contactará a la brevedad." +
              (whatsapp ? " Si quieres agilizarlo, también puedes enviarnos el resumen por WhatsApp." : ""),
            whatsapp ? [{ label: "Enviar resumen por WhatsApp", href: whatsapp }] : undefined,
          );
          setPhase("chat");
          setDraft({});
          setQuickReplies(mainMenu);
          return;
        }
        case "invalid": {
          const invalid = firstInvalidStep(result.fieldErrors);
          if (!invalid) break;
          const updated = { ...draft };
          delete updated[invalid.id];
          setDraft(updated);
          push("bot", invalid.error);
          askNext(updated);
          return;
        }
        case "unavailable":
          push(
            "bot",
            `El envío en línea aún no está habilitado, así que tu solicitud no se ha enviado.${contactEmail ? ` Escríbenos a ${contactEmail}.` : ""}`,
            contactEmail ? [{ label: `Escribir a ${contactEmail}`, href: `mailto:${contactEmail}` }] : undefined,
          );
          setPhase("review");
          return;
        case "rate_limited":
          push("bot", "Recibimos demasiados envíos seguidos. Espera unos minutos e inténtalo de nuevo.");
          setPhase("review");
          return;
        case "rejected":
        case "failed":
          break;
      }
    } catch {
      // Se informa abajo como falla general.
    }
    push("bot", "No pudimos enviar tu solicitud. Espera unos segundos e inténtalo de nuevo.");
    setPhase("review");
  }

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={`Asistente de ${brandName}`}
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
          }}
          className="fixed right-4 bottom-22 z-40 flex h-[min(36rem,calc(100dvh-7rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl shadow-primary/20 sm:right-6 sm:bottom-24"
        >
          <header className="flex items-center justify-between gap-3 bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2">
              <Bot className="size-5" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">Asistente de {brandName}</p>
                <p className="text-xs opacity-80">Respuestas inmediatas</p>
              </div>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar asistente"
              className="inline-flex size-9 items-center justify-center rounded-md hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </header>

          <div ref={logRef} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message) => (
              <div key={message.id} className={cn("flex", message.from === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line",
                    message.from === "user"
                      ? "rounded-br-sm bg-primary text-primary-foreground dark:bg-[#4fd8f0] dark:text-[#06102a]"
                      : "rounded-bl-sm bg-muted text-foreground",
                  )}
                >
                  {message.from === "bot" && <span className="sr-only">Asistente: </span>}
                  {message.text}
                  {message.links && message.links.length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {message.links.map((link) => (
                        <li key={link.href}>
                          <ChatLinkItem link={link} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}

            {(phase === "review" || phase === "sending") && (
              <div className="rounded-xl border border-border bg-background p-3 text-sm">
                <label className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                    className="mt-1 size-4 accent-[var(--primary)]"
                  />
                  <span>
                    He leído y acepto el{" "}
                    <Link href="/aviso-de-privacidad" target="_blank" className="font-semibold text-secondary underline underline-offset-2">
                      aviso de privacidad
                      <span className="sr-only"> (se abre en una pestaña nueva)</span>
                    </Link>
                    . Mis datos se usarán únicamente para atender esta solicitud.
                  </span>
                </label>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" onClick={sendQuote} disabled={!consent || phase === "sending"}>
                    {phase === "sending" ? (
                      <>
                        <Loader2 className="animate-spin" aria-hidden="true" />
                        Enviando…
                      </>
                    ) : (
                      <>
                        Enviar solicitud
                        <Send aria-hidden="true" />
                      </>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={phase === "sending"}
                    onClick={() => handleQuickReply({ label: "Cancelar cotización", action: { type: "cancel-quote" } })}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            )}

            {quickReplies.length > 0 && phase !== "review" && phase !== "sending" && (
              <div className="flex flex-wrap gap-2 pt-1">
                {quickReplies.map((reply) => (
                  <button
                    key={reply.label}
                    type="button"
                    onClick={() => handleQuickReply(reply)}
                    className="rounded-full border border-secondary/40 bg-surface px-3 py-1.5 text-left text-xs font-semibold text-secondary transition-colors hover:bg-secondary/10 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
                  >
                    {reply.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmitText} className="flex items-center gap-2 border-t border-border p-3">
            <label htmlFor="chat-input" className="sr-only">
              Escribe tu mensaje
            </label>
            <input
              ref={inputRef}
              id="chat-input"
              type={currentStep?.inputType ?? "text"}
              autoComplete="off"
              maxLength={3000}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={currentStep?.placeholder ?? "Escribe tu pregunta…"}
              disabled={phase === "sending"}
              className="h-10 min-w-0 flex-1 rounded-md border border-border bg-background px-3 text-sm text-foreground placeholder:text-body/70 focus-visible:border-secondary focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
            />
            <Button type="submit" size="icon" className="size-10" aria-label="Enviar mensaje" disabled={!input.trim() || phase === "sending"}>
              <Send aria-hidden="true" />
            </Button>
          </form>
        </div>
      )}

      <button
        ref={launcherRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-label={open ? "Cerrar asistente" : "Abrir asistente: dudas y cotizaciones"}
        className="fixed right-4 bottom-4 z-40 inline-flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none sm:right-6 sm:bottom-6 dark:bg-[#4fd8f0] dark:text-[#06102a]"
      >
        {open ? <X className="size-6" aria-hidden="true" /> : <MessageCircle className="size-6" aria-hidden="true" />}
      </button>
    </>
  );
}

function ChatLinkItem({ link }: { link: ChatLink }) {
  const className = "font-semibold text-secondary underline underline-offset-2";
  if (link.href.startsWith("/")) {
    return (
      <Link href={link.href} className={className}>
        {link.label}
      </Link>
    );
  }
  const external = link.href.startsWith("http");
  return (
    <a
      href={link.href}
      className={className}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {link.label}
      {external && <span className="sr-only"> (se abre en una pestaña nueva)</span>}
    </a>
  );
}

/** Llave de idempotencia del envío (mismo formato que los formularios). */
function newSubmissionId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
