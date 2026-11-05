"use client";

import { submitDiagnostic } from "@/features/leads/actions";
import { contactMethodOptions, type Option } from "@/features/leads/options";
import { diagnosticSchema } from "@/features/leads/schemas";
import { useLeadForm } from "@/hooks/use-lead-form";
import { SelectField, TextareaField, TextField } from "./form-fields";
import { FormShell } from "./form-shell";

type DiagnosticFormProps = {
  /** Soluciones publicadas (desde la API) más la opción "no estoy seguro". */
  topicOptions: Option[];
};

export function DiagnosticForm({ topicOptions }: DiagnosticFormProps) {
  const { form, onSubmit, submitState } = useLeadForm({
    schema: diagnosticSchema,
    action: submitDiagnostic,
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      company: "",
      topic: undefined,
      contactMethod: undefined,
      availability: "",
      message: "",
      website: "",
    },
  });
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <FormShell
      title="Solicitud de diagnóstico"
      submitLabel="Solicitar diagnóstico"
      submitState={submitState}
      onSubmit={onSubmit}
      consentRegistration={register("consent")}
      consentError={errors.consent}
      honeypotRegistration={register("website")}
    >
      <TextField label="Nombre completo" required autoComplete="name" registration={register("name")} error={errors.name} />
      <TextField
        label="Empresa"
        required
        autoComplete="organization"
        registration={register("company")}
        error={errors.company}
      />
      <TextField
        label="Correo electrónico"
        type="email"
        required
        autoComplete="email"
        registration={register("email")}
        error={errors.email}
      />
      <TextField
        label="Teléfono"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        hint="10 dígitos."
        registration={register("phone")}
        error={errors.phone}
      />
      <SelectField
        className="sm:col-span-2"
        label="Tema del diagnóstico"
        required
        options={topicOptions}
        registration={register("topic")}
        error={errors.topic}
      />
      <SelectField
        label="Formato de la reunión"
        required
        options={contactMethodOptions}
        registration={register("contactMethod")}
        error={errors.contactMethod}
      />
      <TextField
        label="Disponibilidad"
        placeholder="Ej. martes y jueves por la mañana"
        registration={register("availability")}
        error={errors.availability}
      />
      <TextareaField
        className="sm:col-span-2"
        label="Describe la situación actual"
        required
        placeholder="¿Qué proceso o área quieres mejorar? ¿Qué está pasando hoy?"
        registration={register("message")}
        error={errors.message}
      />
    </FormShell>
  );
}
