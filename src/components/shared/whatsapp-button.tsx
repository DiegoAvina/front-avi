import { MessageCircle } from "lucide-react";
import { getSiteSettings, whatsappHref } from "@/lib/content";

type WhatsAppButtonProps = {
  message?: string;
};

/**
 * Botón flotante de WhatsApp. Solo se renderiza si el número de WhatsApp
 * está capturado en la configuración del panel.
 */
export async function WhatsAppButton({
  message = "Hola, me gustaría recibir información sobre sus soluciones.",
}: WhatsAppButtonProps) {
  const { contact } = await getSiteSettings();
  const href = whatsappHref(contact.whatsapp, message);
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp (se abre en una pestaña nueva)"
      className="fixed right-4 bottom-4 z-30 inline-flex size-14 items-center justify-center rounded-full bg-success text-white shadow-lg shadow-primary/20 transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <MessageCircle className="size-6" aria-hidden="true" />
    </a>
  );
}
