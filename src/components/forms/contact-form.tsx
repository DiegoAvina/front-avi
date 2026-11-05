"use client";

import { submitContact } from "@/features/leads/actions";
import { contactSubjectOptions } from "@/features/leads/options";
import { contactSchema } from "@/features/leads/schemas";
import { useLeadForm } from "@/hooks/use-lead-form";
import { SelectField, TextareaField, TextField } from "./form-fields";
import { FormShell } from "./form-shell";

export function ContactForm() {
  const { form, onSubmit, submitState } = useLeadForm({
    schema: contactSchema,
    action: submitContact,
    defaultValues: { name: "", email: "", phone: "", company: "", subject: undefined, message: "", website: "" },
  });
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <FormShell
      title="Formulario de contacto"
      submitLabel="Enviar mensaje"
      submitState={submitState}
      onSubmit={onSubmit}
      consentRegistration={register("consent")}
      consentError={errors.consent}
      honeypotRegistration={register("website")}
    >
      <TextField label="Nombre completo" required autoComplete="name" registration={register("name")} error={errors.name} />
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
      <TextField label="Empresa" autoComplete="organization" registration={register("company")} error={errors.company} />
      <SelectField
        className="sm:col-span-2"
        label="¿Sobre qué quieres hablar?"
        required
        options={contactSubjectOptions}
        registration={register("subject")}
        error={errors.subject}
      />
      <TextareaField
        className="sm:col-span-2"
        label="Mensaje"
        required
        placeholder="Cuéntanos brevemente en qué podemos ayudarte."
        registration={register("message")}
        error={errors.message}
      />
    </FormShell>
  );
}
