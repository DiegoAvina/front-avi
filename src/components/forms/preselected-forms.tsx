"use client";

import { useSearchParams } from "next/navigation";
import type { Option } from "@/features/leads/options";
import type { DemoInput, QuoteInput } from "@/features/leads/schemas";
import { DemoRequestForm } from "./demo-request-form";
import { QuoteForm } from "./quote-form";

/**
 * Leen el parámetro de la URL y preseleccionan la opción solo si existe en el
 * catálogo publicado. Deben renderizarse dentro de <Suspense> (requisito de
 * useSearchParams en rutas prerenderizadas).
 */

function pickValid<T extends string>(value: string | null, options: readonly { value: string }[]): T | undefined {
  return value && options.some((option) => option.value === value) ? (value as T) : undefined;
}

export function DemoRequestFormFromUrl({ productOptions }: { productOptions: Option[] }) {
  const searchParams = useSearchParams();
  const product = pickValid<DemoInput["product"]>(searchParams.get("producto"), productOptions);
  return <DemoRequestForm key={product ?? "none"} productOptions={productOptions} defaultProduct={product} />;
}

export function QuoteFormFromUrl({ serviceOptions }: { serviceOptions: Option[] }) {
  const searchParams = useSearchParams();
  const service = pickValid<QuoteInput["service"]>(searchParams.get("servicio"), serviceOptions);
  return <QuoteForm key={service ?? "none"} serviceOptions={serviceOptions} defaultService={service} />;
}
