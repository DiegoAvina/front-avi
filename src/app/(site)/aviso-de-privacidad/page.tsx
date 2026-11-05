import { AlertTriangle } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { buildMetadata } from "@/lib/metadata";
import { getSiteSettings } from "@/lib/content";

/**
 * BORRADOR. Estructura base de aviso de privacidad integral conforme a la
 * Ley Federal de Protección de Datos Personales en Posesión de los Particulares.
 * Debe ser revisado y aprobado por un abogado antes de publicarse. Mientras
 * sea borrador, la página no se indexa.
 */
export const metadata = buildMetadata({
  title: "Aviso de privacidad",
  description: "Aviso de privacidad sobre el tratamiento de los datos personales recabados a través de este sitio.",
  path: "/aviso-de-privacidad",
  noIndex: true,
});

function Pending({ children }: { children: React.ReactNode }) {
  return <mark className="rounded bg-warning/15 px-1 font-semibold text-warning">[{children}]</mark>;
}

const sections = [
  { id: "responsable", title: "1. Identidad y domicilio del responsable" },
  { id: "datos", title: "2. Datos personales que recabamos" },
  { id: "finalidades", title: "3. Finalidades del tratamiento" },
  { id: "transferencias", title: "4. Transferencias de datos" },
  { id: "arco", title: "5. Derechos ARCO" },
  { id: "revocacion", title: "6. Revocación del consentimiento y limitación del uso" },
  { id: "tecnologias", title: "7. Cookies y tecnologías de rastreo" },
  { id: "seguridad", title: "8. Medidas de seguridad" },
  { id: "cambios", title: "9. Cambios al aviso de privacidad" },
];

export default async function PrivacyPage() {
  const { legal, brandName } = await getSiteSettings();
  const responsible = legal.name ?? <Pending>Razón social del responsable</Pending>;
  const address = legal.address ?? <Pending>Domicilio del responsable</Pending>;
  const privacyEmail = legal.privacyEmail ? (
    <a href={`mailto:${legal.privacyEmail}`} className="font-semibold text-secondary underline">
      {legal.privacyEmail}
    </a>
  ) : (
    <Pending>Correo para derechos ARCO</Pending>
  );

  return (
    <article aria-labelledby="page-title" className="py-14 sm:py-20">
      <Container size="narrow">
        <Breadcrumbs items={[{ label: "Aviso de privacidad", href: "/aviso-de-privacidad" }]} />

        <div role="note" className="mt-8 flex gap-3 rounded-lg border border-warning/30 bg-warning/5 p-4 text-sm leading-relaxed text-foreground">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" />
          <p>
            <strong className="font-semibold">Documento en borrador.</strong> Este aviso es una estructura base pendiente de
            revisión legal y de la confirmación de los datos del responsable. No debe considerarse definitivo.
          </p>
        </div>

        <h1 id="page-title" className="type-h1 mt-10">
          Aviso de privacidad
        </h1>
        <p className="mt-4 text-body">
          Última actualización: {legal.lastUpdated ?? <Pending>Fecha de publicación</Pending>}
        </p>

        <nav aria-label="Contenido del aviso" className="mt-10 rounded-xl border border-border bg-surface p-6">
          <h2 className="text-sm font-bold tracking-wide uppercase">Contenido</h2>
          <ol className="mt-4 space-y-1.5 text-sm">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="text-secondary hover:underline">
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-12 space-y-12 leading-relaxed text-body [&_h2]:scroll-mt-24 [&_h2]:text-2xl [&_h2]:font-bold [&_li]:mt-2 [&_p]:mt-4 [&_strong]:text-foreground [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6">
          <section aria-labelledby="responsable">
            <h2 id="responsable">{sections[0].title}</h2>
            <p>
              {responsible} (en adelante, “{brandName}”), con domicilio en {address}, es responsable del tratamiento de los
              datos personales que nos proporcione a través de este sitio web, de conformidad con la Ley Federal de
              Protección de Datos Personales en Posesión de los Particulares y demás normativa aplicable.
            </p>
          </section>

          <section aria-labelledby="datos">
            <h2 id="datos">{sections[1].title}</h2>
            <p>
              A través de los formularios de contacto, cotización, demostración y diagnóstico podemos recabar las siguientes
              categorías de datos personales:
            </p>
            <ul>
              <li>
                <strong>Identificación:</strong> nombre completo.
              </li>
              <li>
                <strong>Contacto:</strong> correo electrónico y número telefónico.
              </li>
              <li>
                <strong>Laborales:</strong> empresa, puesto y tamaño de la organización.
              </li>
              <li>
                <strong>Información de la solicitud:</strong> descripción del proyecto o necesidad, servicio o producto de
                interés, presupuesto estimado, disponibilidad y preferencias de contacto.
              </li>
            </ul>
            <p>No recabamos datos personales sensibles a través de este sitio. Le pedimos no incluirlos en sus mensajes.</p>
          </section>

          <section aria-labelledby="finalidades">
            <h2 id="finalidades">{sections[2].title}</h2>
            <p>
              <strong>Finalidades primarias</strong>, necesarias para atender su solicitud:
            </p>
            <ul>
              <li>Atender y dar seguimiento a sus solicitudes de contacto, cotización, demostración o diagnóstico.</li>
              <li>Elaborar y enviar propuestas comerciales relacionadas con su solicitud.</li>
              <li>Registrar su interés en el acceso anticipado a nuestros productos.</li>
            </ul>
            <p>
              <strong>Finalidades secundarias</strong>, que no son necesarias para atender su solicitud:
            </p>
            <ul>
              <li>Enviarle información sobre nuevos servicios, productos o contenidos.</li>
              <li>Realizar encuestas de calidad y análisis estadísticos internos.</li>
            </ul>
            <p>
              Si no desea que sus datos se traten para las finalidades secundarias, puede manifestarlo en cualquier momento
              escribiendo a {privacyEmail}. Su negativa no afectará la atención de su solicitud.
            </p>
          </section>

          <section aria-labelledby="transferencias">
            <h2 id="transferencias">{sections[3].title}</h2>
            <p>
              No transferimos sus datos personales a terceros sin su consentimiento, salvo en los casos previstos por la ley.
              Podemos apoyarnos en proveedores de servicios tecnológicos (por ejemplo, hospedaje y correo electrónico) que
              tratan los datos por cuenta nuestra y bajo obligaciones de confidencialidad.{" "}
              <Pending>Confirmar proveedores y, en su caso, transferencias específicas</Pending>
            </p>
          </section>

          <section aria-labelledby="arco">
            <h2 id="arco">{sections[4].title}</h2>
            <p>
              Usted tiene derecho a acceder a sus datos personales, rectificarlos, cancelarlos u oponerse a su tratamiento
              (derechos ARCO). Para ejercerlos, envíe una solicitud a {privacyEmail} que incluya:
            </p>
            <ul>
              <li>Su nombre y un medio para comunicarle la respuesta.</li>
              <li>Documentos que acrediten su identidad o, en su caso, la representación legal.</li>
              <li>La descripción clara de los datos y del derecho que desea ejercer.</li>
              <li>Cualquier elemento que facilite la localización de sus datos.</li>
            </ul>
            <p>
              Responderemos en los plazos establecidos por la ley. <Pending>Confirmar plazos y procedimiento con asesoría legal</Pending>
            </p>
          </section>

          <section aria-labelledby="revocacion">
            <h2 id="revocacion">{sections[5].title}</h2>
            <p>
              Puede revocar el consentimiento otorgado para el tratamiento de sus datos, así como limitar su uso o
              divulgación, mediante una solicitud a {privacyEmail}. En algunos casos no podremos atender la solicitud de
              inmediato cuando exista una obligación legal de conservar los datos.
            </p>
          </section>

          <section aria-labelledby="tecnologias">
            <h2 id="tecnologias">{sections[6].title}</h2>
            <p>
              Este sitio puede utilizar cookies y tecnologías similares para su funcionamiento y para obtener estadísticas de
              uso. <Pending>Detallar las herramientas de analítica y cookies efectivamente utilizadas</Pending> Puede
              deshabilitarlas desde la configuración de su navegador.
            </p>
          </section>

          <section aria-labelledby="seguridad">
            <h2 id="seguridad">{sections[7].title}</h2>
            <p>
              Implementamos medidas de seguridad administrativas, técnicas y físicas para proteger sus datos personales contra
              daño, pérdida, alteración, destrucción o uso, acceso o tratamiento no autorizado, incluyendo conexiones
              cifradas (HTTPS) y control de acceso a la información.
            </p>
          </section>

          <section aria-labelledby="cambios">
            <h2 id="cambios">{sections[8].title}</h2>
            <p>
              Este aviso puede modificarse para atender cambios legales, de nuestros servicios o de nuestras prácticas de
              privacidad. Publicaremos cualquier modificación en esta misma página, indicando la fecha de la última
              actualización.
            </p>
          </section>
        </div>
      </Container>
    </article>
  );
}
