import { Suspense } from "react";
import { QuoteForm } from "@/components/forms/quote-form";
import { QuoteFormFromUrl } from "@/components/forms/preselected-forms";
import { FormPageLayout, NextSteps } from "@/components/shared/form-page-layout";
import { getFormCatalog } from "@/lib/content";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Solicitar cotización",
  description: "Describe tu proyecto y recibe una propuesta con alcance, entregables, tiempos y costos.",
  path: "/solicitar-cotizacion",
});

const steps = [
  { title: "Revisamos tu solicitud", description: "Analizamos la información y, si hace falta, te contactamos para aclarar detalles." },
  { title: "Reunión de alcance", description: "Conversamos sobre objetivos, usuarios, sistemas actuales y restricciones." },
  { title: "Propuesta formal", description: "Recibes una propuesta con alcance, entregables, cronograma y costos." },
];

export default async function QuotePage() {
  const { services } = await getFormCatalog();

  return (
    <FormPageLayout
      breadcrumb="Solicitar cotización"
      path="/solicitar-cotizacion"
      eyebrow="Cotización"
      title="Cuéntanos sobre tu proyecto."
      description="Mientras más contexto compartas, más precisa será nuestra propuesta. No necesitas tener todo definido."
      aside={<NextSteps steps={steps} />}
    >
      {/* El servicio puede preseleccionarse con ?servicio=<slug> */}
      <Suspense fallback={<QuoteForm serviceOptions={services} />}>
        <QuoteFormFromUrl serviceOptions={services} />
      </Suspense>
    </FormPageLayout>
  );
}
