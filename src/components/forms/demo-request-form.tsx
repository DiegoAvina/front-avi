"use client";

import { submitDemo } from "@/features/leads/actions";
import { companySizeOptions, type Option } from "@/features/leads/options";
import { demoSchema, type DemoInput } from "@/features/leads/schemas";
import { useLeadForm } from "@/hooks/use-lead-form";
import { SelectField, TextareaField, TextField } from "./form-fields";
import { FormShell } from "./form-shell";

type DemoRequestFormProps = {
  /** Productos publicados (desde la API). */
  productOptions: Option[];
  /** Producto preseleccionado (p. ej. desde /solicitar-demo?producto=crm). */
  defaultProduct?: DemoInput["product"];
};

export function DemoRequestForm({ productOptions, defaultProduct }: DemoRequestFormProps) {
  const { form, onSubmit, submitState } = useLeadForm({
    schema: demoSchema,
    action: submitDemo,
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      company: "",
      product: defaultProduct,
      companySize: undefined,
      role: "",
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
      title="Solicitud de demostración o acceso anticipado"
      submitLabel="Enviar solicitud"
      submitState={submitState}
      onSubmit={onSubmit}
      consentRegistration={register("consent")}
      consentError={errors.consent}
      honeypotRegistration={register("website")}
    >
      <SelectField
        className="sm:col-span-2"
        label="Producto de interés"
        required
        options={productOptions}
        registration={register("product")}
        error={errors.product}
      />
      <TextField label="Nombre completo" required autoComplete="name" registration={register("name")} error={errors.name} />
      <TextField label="Puesto" autoComplete="organization-title" registration={register("role")} error={errors.role} />
      <TextField
        label="Empresa"
        required
        autoComplete="organization"
        registration={register("company")}
        error={errors.company}
      />
      <SelectField
        label="Tamaño de la empresa"
        required
        options={companySizeOptions}
        registration={register("companySize")}
        error={errors.companySize}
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
      <TextareaField
        className="sm:col-span-2"
        label="¿Qué te gustaría resolver con este producto?"
        rows={4}
        registration={register("message")}
        error={errors.message}
      />
    </FormShell>
  );
}
