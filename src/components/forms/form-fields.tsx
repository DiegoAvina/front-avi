"use client";

import { useId } from "react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { AlertCircle } from "lucide-react";
import type { Option } from "@/features/leads/options";
import { cn } from "@/lib/utils";

/**
 * Campos de formulario accesibles: cada control tiene <label>, estado
 * aria-invalid y mensajes de ayuda/error vinculados con aria-describedby.
 */

type BaseFieldProps = {
  label: string;
  registration: UseFormRegisterReturn;
  error?: FieldError;
  hint?: string;
  required?: boolean;
  className?: string;
};

const controlClass =
  "block w-full rounded-md border border-input bg-surface px-3.5 text-[0.9375rem] text-foreground shadow-xs transition-[border-color,box-shadow] placeholder:text-body/60 hover:border-body/50 focus-visible:border-secondary focus-visible:ring-3 focus-visible:ring-secondary/20 focus-visible:outline-none aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/20 disabled:cursor-not-allowed disabled:opacity-60";

function useFieldIds(error?: FieldError, hint?: string) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return { id, hintId, errorId, describedBy };
}

function FieldLabel({ htmlFor, label, required }: { htmlFor: string; label: string; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-foreground">
      {label}
      {required ? (
        <span className="ml-0.5 text-destructive" aria-hidden="true">
          *
        </span>
      ) : (
        <span className="ml-1.5 text-xs font-normal text-body">(opcional)</span>
      )}
    </label>
  );
}

function FieldMessages({ hint, hintId, error, errorId }: { hint?: string; hintId?: string; error?: FieldError; errorId?: string }) {
  return (
    <>
      {hint && (
        <p id={hintId} className="mt-1.5 text-[0.8125rem] text-body">
          {hint}
        </p>
      )}
      {error?.message && (
        <p id={errorId} className="mt-1.5 flex items-start gap-1.5 text-[0.8125rem] font-medium text-destructive">
          <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden="true" />
          {error.message}
        </p>
      )}
    </>
  );
}

type TextFieldProps = BaseFieldProps & {
  type?: "text" | "email" | "tel";
  autoComplete?: string;
  placeholder?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
};

export function TextField({
  label,
  registration,
  error,
  hint,
  required,
  className,
  type = "text",
  autoComplete,
  placeholder,
  inputMode,
}: TextFieldProps) {
  const { id, hintId, errorId, describedBy } = useFieldIds(error, hint);
  return (
    <div className={className}>
      <FieldLabel htmlFor={id} label={label} required={required} />
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        inputMode={inputMode}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        aria-describedby={describedBy}
        className={cn(controlClass, "h-11")}
        {...registration}
      />
      <FieldMessages hint={hint} hintId={hintId} error={error} errorId={errorId} />
    </div>
  );
}

type TextareaFieldProps = BaseFieldProps & { rows?: number; placeholder?: string };

export function TextareaField({ label, registration, error, hint, required, className, rows = 5, placeholder }: TextareaFieldProps) {
  const { id, hintId, errorId, describedBy } = useFieldIds(error, hint);
  return (
    <div className={className}>
      <FieldLabel htmlFor={id} label={label} required={required} />
      <textarea
        id={id}
        rows={rows}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        aria-describedby={describedBy}
        className={cn(controlClass, "min-h-32 resize-y py-3 leading-relaxed")}
        {...registration}
      />
      <FieldMessages hint={hint} hintId={hintId} error={error} errorId={errorId} />
    </div>
  );
}

type SelectFieldProps = BaseFieldProps & { options: readonly Option[]; placeholder?: string };

/** Select nativo: mejor experiencia en móvil y accesibilidad garantizada. */
export function SelectField({
  label,
  registration,
  error,
  hint,
  required,
  className,
  options,
  placeholder = "Selecciona una opción",
}: SelectFieldProps) {
  const { id, hintId, errorId, describedBy } = useFieldIds(error, hint);
  return (
    <div className={className}>
      <FieldLabel htmlFor={id} label={label} required={required} />
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        aria-describedby={describedBy}
        className={cn(
          controlClass,
          "h-11 appearance-none bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23526579' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")] bg-[length:1.1rem] bg-[right_0.75rem_center] bg-no-repeat pr-10",
        )}
        {...registration}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <FieldMessages hint={hint} hintId={hintId} error={error} errorId={errorId} />
    </div>
  );
}

type CheckboxFieldProps = {
  registration: UseFormRegisterReturn;
  error?: FieldError;
  children: React.ReactNode;
};

export function CheckboxField({ registration, error, children }: CheckboxFieldProps) {
  const { id, errorId, describedBy } = useFieldIds(error);
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="mt-0.5 size-5 shrink-0 cursor-pointer rounded border-input accent-secondary"
          {...registration}
        />
        <label htmlFor={id} className="cursor-pointer text-sm leading-relaxed text-body">
          {children}
        </label>
      </div>
      <FieldMessages error={error} errorId={errorId} />
    </div>
  );
}

/**
 * Campo trampa para bots. Oculto visualmente y para tecnologías de asistencia;
 * los usuarios reales nunca lo llenan.
 */
export function HoneypotField({ registration }: { registration: UseFormRegisterReturn }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        No llenar este campo
        <input type="text" tabIndex={-1} autoComplete="off" {...registration} />
      </label>
    </div>
  );
}
