"use client";

import { useEffect, useState } from "react";
import { useForm, type DefaultValues, type FieldValues, type Path, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import type { LeadActionResult } from "@/features/leads/types";

export type SubmitState = "idle" | "submitting" | LeadActionResult["status"] | "error";

type UseLeadFormOptions<TSchema extends z.ZodType<FieldValues, FieldValues>> = {
  schema: TSchema;
  defaultValues: DefaultValues<z.input<TSchema>>;
  action: (input: unknown) => Promise<LeadActionResult>;
};

/**
 * Orquesta un formulario comercial:
 * - Validación en el navegador con el esquema Zod compartido.
 * - Marca de tiempo anti-bots y llave de idempotencia al montar el formulario.
 * - Llamada a la Server Action y traducción de su resultado a estados de UI.
 * - Errores del servidor reflejados en los campos correspondientes.
 */
export function useLeadForm<TSchema extends z.ZodType<FieldValues, FieldValues>>({
  schema,
  defaultValues,
  action,
}: UseLeadFormOptions<TSchema>) {
  const form = useForm<z.input<TSchema>, unknown, z.output<TSchema>>({
    // zodResolver no infiere tipos con un esquema genérico; cada formulario usa un esquema concreto.
    resolver: zodResolver(schema as never) as unknown as Resolver<z.input<TSchema>, unknown, z.output<TSchema>>,
    defaultValues,
    mode: "onTouched",
    // El foco se gestiona en orden visual (ver focusFirstInvalid), no en orden de registro.
    shouldFocusError: false,
  });
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const { setValue, setError } = form;

  useEffect(() => {
    setValue("startedAt" as Path<z.input<TSchema>>, Date.now() as never);
    setValue("submissionId" as Path<z.input<TSchema>>, newSubmissionId() as never);
  }, [setValue]);

  const onSubmit = form.handleSubmit(
    async (values, event) => {
      setSubmitState("submitting");
      try {
        const result = await action(values);
        if (result.status === "invalid") {
          Object.entries(result.fieldErrors).forEach(([field, messages]) => {
            if (messages?.[0]) setError(field as Path<z.input<TSchema>>, { type: "server", message: messages[0] });
          });
          focusFirstInvalid(event);
        }
        // Un envío nuevo después de un éxito no debe tratarse como reintento del anterior.
        if (result.status === "success") {
          setValue("submissionId" as Path<z.input<TSchema>>, newSubmissionId() as never);
        }
        setSubmitState(result.status);
      } catch {
        setSubmitState("error");
      }
    },
    (_errors, event) => {
      setSubmitState("idle");
      focusFirstInvalid(event);
    },
  );

  return { form, onSubmit, submitState };
}

/**
 * Llave de idempotencia del envío: los reintentos del mismo envío la reutilizan
 * y el backend no duplica la solicitud.
 */
function newSubmissionId(): string {
  // `randomUUID` solo existe en contextos seguros (HTTPS o localhost).
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Enfoca el primer campo inválido según el orden visual del formulario.
 * Se difiere un cuadro para que React haya aplicado aria-invalid.
 */
function focusFirstInvalid(event?: React.BaseSyntheticEvent) {
  const formElement = event?.target instanceof HTMLFormElement ? event.target : null;
  if (!formElement) return;
  requestAnimationFrame(() => {
    formElement.querySelector<HTMLElement>("[aria-invalid=\"true\"]")?.focus();
  });
}
