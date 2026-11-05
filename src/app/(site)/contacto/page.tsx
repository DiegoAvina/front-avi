import Link from "next/link";
import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { FormPageLayout } from "@/components/shared/form-page-layout";
import { buildMetadata } from "@/lib/metadata";
import { getSiteSettings, whatsappHref } from "@/lib/content";

export const metadata = buildMetadata({
  title: "Contacto",
  description: "Cuéntanos sobre tu proyecto o necesidad tecnológica. Te responderemos con una propuesta de siguiente paso.",
  path: "/contacto",
});

const otherRequests = [
  { label: "Solicitar una cotización", href: "/solicitar-cotizacion" },
  { label: "Solicitar una demostración de producto", href: "/solicitar-demo" },
  { label: "Agendar un diagnóstico", href: "/agendar-diagnostico" },
];

export default async function ContactPage() {
  const { contact } = await getSiteSettings();
  const { email, phone, city } = contact;
  const whatsapp = whatsappHref(contact.whatsapp, "Hola, me gustaría recibir información sobre sus soluciones.");
  const channels = [
    email && { icon: Mail, label: "Correo", value: email, href: `mailto:${email}` },
    phone && { icon: Phone, label: "Teléfono", value: phone, href: `tel:${phone.replace(/\s/g, "")}` },
    whatsapp && { icon: MessageCircle, label: "WhatsApp", value: "Enviar mensaje", href: whatsapp },
    city && { icon: MapPin, label: "Ubicación", value: city },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string }[];

  return (
    <FormPageLayout
      breadcrumb="Contacto"
      path="/contacto"
      eyebrow="Contacto"
      title="Hablemos de tu proyecto."
      description="Cuéntanos qué quieres resolver. Revisaremos tu mensaje y te contactaremos para entender mejor tu necesidad."
      aside={
        <div className="space-y-10">
          {channels.length > 0 && (
            <div>
              <h2 className="text-base font-bold">Otros canales</h2>
              <ul className="mt-4 space-y-3">
                {channels.map(({ icon: ChannelIcon, label, value, href }) => (
                  <li key={label} className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-md bg-muted text-secondary">
                      <ChannelIcon className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-body uppercase">{label}</p>
                      {href ? (
                        <a
                          href={href}
                          className="font-semibold text-foreground hover:text-secondary"
                          {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                        >
                          {value}
                        </a>
                      ) : (
                        <p className="font-semibold text-foreground">{value}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h2 className="text-base font-bold">¿Buscas algo más específico?</h2>
            <ul className="mt-4 space-y-1">
              {otherRequests.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="inline-flex min-h-10 items-center gap-2 font-semibold text-secondary hover:underline">
                    {item.label}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      }
    >
      <ContactForm />
    </FormPageLayout>
  );
}
