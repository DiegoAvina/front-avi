"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Info, Loader2, Send } from "lucide-react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import type { SubmitState } from "@/hooks/use-lead-form";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import { CheckboxField, HoneypotField } from "./form-fields";

type FormShellProps = {
  title: string;
  submitLabel: string;
  submitState: SubmitState;
  onSubmit: (event?: React.BaseSyntheticEvent) => Promise<void>;
  consentRegistration: UseFormRegisterReturn;
  consentError?: FieldError;
  honeypotRegistration: UseFormRegisterReturn;
  children: React.ReactNode;
};

/**
 * Estructura común de los formularios comerciales: campos, consentimiento,
 * honeypot, botón de envío y mensajes de resultado (anunciados por lectores de pantalla).
 */
export function FormShell({
  title,
  submitLabel,
  submitState,
  onSubmit,
  consentRegistration,
  consentError,
  honeypotRegistration,
  children,
}: FormShellProps) {
  const submitting = submitState === "submitting";

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-label={title}
      aria-busy={submitting || undefined}
      className="relative rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
    >
      <p className="mb-6 text-sm text-body">
        Los campos marcados con <span className="text-destructive">*</span> son obligatorios.
      </p>

      <div className="grid gap-5 sm:grid-cols-2">{children}</div>

      <HoneypotField registration={honeypotRegistration} />

      <div className="mt-6 border-t border-border pt-6">
        <CheckboxField registration={consentRegistration} error={consentError}>
          He leído y acepto el{" "}
          <Link href="/aviso-de-privacidad" target="_blank" className="font-semibold text-secondary underline underline-offset-2">
            aviso de privacidad
            <span className="sr-only"> (se abre en una pestaña nueva)</span>
          </Link>
          . Mis datos se usarán únicamente para atender esta solicitud.
        </CheckboxField>
      </div>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Enviando…
            </>
          ) : (
            <>
              {submitLabel}
              <Send aria-hidden="true" />
            </>
          )}
        </Button>
      </div>

      <FormStatus state={submitState} />
    </form>
  );
}

function FormStatus({ state }: { state: SubmitState }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible =
    state === "success" ||
    state === "unavailable" ||
    state === "rejected" ||
    state === "rate_limited" ||
    state === "failed" ||
    state === "error";

  useEffect(() => {
    if (visible) ref.current?.focus();
  }, [visible, state]);

  const email = useSiteSettings().contactEmail;

  return (
    <div aria-live="polite" className="empty:hidden">
      {visible && (
        <div ref={ref} tabIndex={-1} className="mt-6 outline-none">
          {state === "success" && (
            <StatusMessage tone="success" title="Recibimos tu solicitud">
              Gracias por escribirnos. Nuestro equipo la revisará y te contactará a la brevedad.
            </StatusMessage>
          )}
          {state === "unavailable" && (
            <StatusMessage tone="info" title="El envío en línea aún no está habilitado">
              Tu información es válida, pero este formulario todavía no está conectado a nuestro sistema, por lo que{" "}
              <strong className="font-semibold">no se ha enviado</strong>.
              {email ? (
                <>
                  {" "}
                  Mientras tanto, escríbenos a{" "}
                  <a href={`mailto:${email}`} className="font-semibold underline underline-offset-2">
                    {email}
                  </a>
                  .
                </>
              ) : (
                " Estamos habilitando este canal de contacto."
              )}
            </StatusMessage>
          )}
          {state === "rate_limited" && (
            <StatusMessage tone="error" title="Recibimos demasiados envíos">
              Por seguridad limitamos el número de solicitudes seguidas. Espera unos minutos e inténtalo de nuevo.
            </StatusMessage>
          )}
          {(state === "rejected" || state === "failed" || state === "error") && (
            <StatusMessage tone="error" title="No pudimos procesar tu solicitud">
              Ocurrió un problema al enviar el formulario y tu información{" "}
              <strong className="font-semibold">no se ha enviado</strong>. Espera unos segundos e inténtalo de nuevo.
              {email && (
                <>
                  {" "}
                  Si el problema continúa, escríbenos a{" "}
                  <a href={`mailto:${email}`} className="font-semibold underline underline-offset-2">
                    {email}
                  </a>
                  .
                </>
              )}
            </StatusMessage>
          )}
        </div>
      )}
    </div>
  );
}

const tones = {
  success: { icon: CheckCircle2, className: "border-success/30 bg-success/5 text-success" },
  info: { icon: Info, className: "border-secondary/30 bg-secondary/5 text-secondary" },
  error: { icon: AlertTriangle, className: "border-destructive/30 bg-destructive/5 text-destructive" },
} as const;

function StatusMessage({ tone, title, children }: { tone: keyof typeof tones; title: string; children: React.ReactNode }) {
  const { icon: Icon, className } = tones[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex gap-3 rounded-lg border p-4 ${className}`}>
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-foreground">{children}</p>
      </div>
    </div>
  );
}
