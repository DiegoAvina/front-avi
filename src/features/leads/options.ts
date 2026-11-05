import { products } from "@/data/products";
import { services } from "@/data/services";
import { solutions } from "@/data/solutions";

/**
 * Opciones de los formularios comerciales. Los `value` se validan en el servidor
 * con los mismos esquemas, por lo que solo se aceptan valores de estas listas.
 */
export type Option = { value: string; label: string };

export const contactSubjectOptions = [
  { value: "proyecto", label: "Quiero platicar sobre un proyecto" },
  { value: "productos", label: "Información sobre productos" },
  { value: "soporte", label: "Soporte o servicio existente" },
  { value: "alianzas", label: "Alianzas y proveedores" },
  { value: "otro", label: "Otro tema" },
] as const satisfies readonly Option[];

export const serviceOptions = [
  ...services.map((service) => ({ value: service.slug, label: service.name })),
  { value: "no-definido", label: "Aún no lo tengo definido" },
] satisfies Option[];

export const productOptions = products.map((product) => ({ value: product.slug, label: product.name })) satisfies Option[];

export const diagnosticTopicOptions = [
  ...solutions.map((solution) => ({ value: solution.slug, label: solution.name })),
  { value: "no-definido", label: "No estoy seguro, quiero orientación" },
] satisfies Option[];

export const budgetOptions = [
  { value: "por-definir", label: "Por definir" },
  { value: "menos-100k", label: "Menos de $100,000 MXN" },
  { value: "100k-300k", label: "$100,000 a $300,000 MXN" },
  { value: "300k-750k", label: "$300,000 a $750,000 MXN" },
  { value: "mas-750k", label: "Más de $750,000 MXN" },
] as const satisfies readonly Option[];

export const timelineOptions = [
  { value: "inmediato", label: "Lo antes posible" },
  { value: "1-3-meses", label: "En 1 a 3 meses" },
  { value: "3-6-meses", label: "En 3 a 6 meses" },
  { value: "explorando", label: "Solo estoy explorando opciones" },
] as const satisfies readonly Option[];

export const companySizeOptions = [
  { value: "1-10", label: "1 a 10 colaboradores" },
  { value: "11-50", label: "11 a 50 colaboradores" },
  { value: "51-250", label: "51 a 250 colaboradores" },
  { value: "mas-250", label: "Más de 250 colaboradores" },
] as const satisfies readonly Option[];

export const contactMethodOptions = [
  { value: "videollamada", label: "Videollamada" },
  { value: "llamada", label: "Llamada telefónica" },
  { value: "presencial", label: "Reunión presencial" },
] as const satisfies readonly Option[];

export function optionValues<T extends readonly Option[]>(options: T): [T[number]["value"], ...T[number]["value"][]] {
  return options.map((option) => option.value) as [T[number]["value"], ...T[number]["value"][]];
}
