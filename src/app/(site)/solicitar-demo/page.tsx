import { Suspense } from "react";
import { Info } from "lucide-react";
import { DemoRequestForm } from "@/components/forms/demo-request-form";
import { DemoRequestFormFromUrl } from "@/components/forms/preselected-forms";
import { FormPageLayout, NextSteps } from "@/components/shared/form-page-layout";
import { getFormCatalog } from "@/lib/content";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Solicitar demostración",
  description: "Solicita una demostración o únete al acceso anticipado de nuestros productos digitales para empresas.",
  path: "/solicitar-demo",
});

const steps = [
  { title: "Registramos tu interés", description: "Guardamos tu solicitud junto con el producto y las necesidades que compartas." },
  { title: "Conversación inicial", description: "Te contactamos para entender tu operación y cómo usarías el producto." },
  {
    title: "Acceso anticipado",
    description: "Cuando haya una versión disponible, te invitamos a conocerla antes de su lanzamiento.",
  },
];

export default async function DemoPage() {
  const { products } = await getFormCatalog();

  return (
    <FormPageLayout
      breadcrumb="Solicitar demostración"
      path="/solicitar-demo"
      eyebrow="Productos digitales"
      title="Solicita una demostración o acceso anticipado."
      description="Nuestros productos se encuentran en desarrollo. Regístrate para conocerlos antes de su lanzamiento y ayudarnos a definir sus funcionalidades."
      aside={
        <div className="space-y-8">
          <p className="flex items-start gap-3 rounded-lg border border-border bg-surface p-4 text-sm leading-relaxed text-body">
            <Info className="mt-0.5 size-4 shrink-0 text-secondary" aria-hidden="true" />
            <span>
              Registrarte no implica ningún compromiso de compra. Te avisaremos cuando el producto de tu interés esté
              disponible para demostración.
            </span>
          </p>
          <NextSteps steps={steps} />
        </div>
      }
    >
      {/* El producto puede preseleccionarse con ?producto=<slug> */}
      <Suspense fallback={<DemoRequestForm productOptions={products} />}>
        <DemoRequestFormFromUrl productOptions={products} />
      </Suspense>
    </FormPageLayout>
  );
}
