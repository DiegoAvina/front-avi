import { DiagnosticForm } from "@/components/forms/diagnostic-form";
import { CheckList } from "@/components/shared/content-blocks";
import { FormPageLayout } from "@/components/shared/form-page-layout";
import { getFormCatalog } from "@/lib/content";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Agendar diagnóstico",
  description:
    "Agenda una sesión de diagnóstico para identificar oportunidades de automatización, digitalización e integración en tu empresa.",
  path: "/agendar-diagnostico",
});

const outcomes = [
  "Una revisión de la situación actual del proceso o área",
  "Identificación de las oportunidades con mayor impacto",
  "Recomendaciones de siguiente paso, aunque no trabajemos juntos",
];

export default async function DiagnosticPage() {
  const { diagnosticTopics } = await getFormCatalog();

  return (
    <FormPageLayout
      breadcrumb="Agendar diagnóstico"
      path="/agendar-diagnostico"
      eyebrow="Diagnóstico"
      title="Agenda un diagnóstico de tu operación."
      description="Una sesión para entender tu situación actual e identificar dónde la tecnología puede generar más valor."
      aside={
        <div>
          <h2 className="text-base font-bold">En la sesión obtendrás</h2>
          <CheckList className="mt-5" items={outcomes} />
          <p className="mt-8 text-sm leading-relaxed text-body">
            Después de recibir tu solicitud te propondremos fechas y horarios disponibles, de acuerdo con el formato que
            prefieras.
          </p>
        </div>
      }
    >
      <DiagnosticForm topicOptions={diagnosticTopics} />
    </FormPageLayout>
  );
}
