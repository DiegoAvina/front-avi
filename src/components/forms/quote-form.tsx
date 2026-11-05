"use client";

import { submitQuote } from "@/features/leads/actions";
import { budgetOptions, timelineOptions, type Option } from "@/features/leads/options";
import { quoteSchema, type QuoteInput } from "@/features/leads/schemas";
import { useLeadForm } from "@/hooks/use-lead-form";
import { SelectField, TextareaField, TextField } from "./form-fields";
import { FormShell } from "./form-shell";

type QuoteFormProps = {
  /** Servicios publicados (desde la API) más la opción "no definido". */
  serviceOptions: Option[];
  /** Servicio preseleccionado (p. ej. desde la página de un servicio). */
  defaultService?: QuoteInput["service"];
};

export function QuoteForm({ serviceOptions, defaultService }: QuoteFormProps) {
  const { form, onSubmit, submitState } = useLeadForm({
    schema: quoteSchema,
    action: submitQuote,
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      company: "",
      service: defaultService,
      budget: undefined,
      timeline: undefined,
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
      title="Solicitud de cotización"
      submitLabel="Solicitar cotización"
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
        label="Servicio de interés"
        required
        options={serviceOptions}
        registration={register("service")}
        error={errors.service}
      />
      <SelectField
        label="Presupuesto estimado"
        required
        options={budgetOptions}
        hint="Nos ayuda a proponer el alcance adecuado."
        registration={register("budget")}
        error={errors.budget}
      />
      <SelectField
        label="¿Cuándo te gustaría comenzar?"
        required
        options={timelineOptions}
        registration={register("timeline")}
        error={errors.timeline}
      />
      <TextareaField
        className="sm:col-span-2"
        label="Describe tu proyecto"
        required
        rows={6}
        placeholder="¿Qué problema quieres resolver? ¿Qué áreas o usuarios participan? ¿Con qué sistemas trabajas hoy?"
        registration={register("message")}
        error={errors.message}
      />
    </FormShell>
  );
}
