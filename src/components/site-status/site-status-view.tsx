import { Mail, MessageCircle, PauseCircle, Rocket, Wrench, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { InteractiveGrid } from "@/components/shared/interactive-grid";
import { FacebookIcon, InstagramIcon, LinkedInIcon, YouTubeIcon } from "@/components/shared/social-icons";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { type SiteMode, type SiteSettings, whatsappHref } from "@/lib/content";
import { Countdown } from "./countdown";

type StatusCopy = {
  eyebrow: string;
  title: string;
  description: string;
  dateLabel: string;
  icon: LucideIcon;
};

/** Textos predeterminados por modo; el mensaje del panel reemplaza la descripción. */
const COPY: Record<Exclude<SiteMode, "live">, StatusCopy> = {
  coming_soon: {
    eyebrow: "PRÓXIMAMENTE",
    title: "Estamos preparando algo nuevo.",
    description: "Muy pronto podrás conocer nuestras soluciones, servicios y productos digitales. Mientras tanto, escríbenos.",
    dateLabel: "Lanzamiento",
    icon: Rocket,
  },
  maintenance: {
    eyebrow: "EN MANTENIMIENTO",
    title: "Estamos mejorando el sitio.",
    description: "Realizamos tareas de mantenimiento programado. Volveremos en breve; gracias por tu paciencia.",
    dateLabel: "Regreso estimado",
    icon: Wrench,
  },
  temporarily_closed: {
    eyebrow: "CERRADO TEMPORALMENTE",
    title: "Volvemos pronto.",
    description: "El sitio está en pausa por el momento. Si necesitas atención, puedes contactarnos por los medios de abajo.",
    dateLabel: "Volvemos el",
    icon: PauseCircle,
  },
};

const socialNetworks = [
  { key: "linkedin", label: "LinkedIn", icon: LinkedInIcon },
  { key: "facebook", label: "Facebook", icon: FacebookIcon },
  { key: "instagram", label: "Instagram", icon: InstagramIcon },
  { key: "youtube", label: "YouTube", icon: YouTubeIcon },
] as const;

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "America/Mexico_City",
});

function formatDate(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : `${dateFormatter.format(date)} (hora del centro de México)`;
}

/**
 * Vista que reemplaza todo el sitio cuando el panel lo pone en un modo
 * distinto de "En línea" (próximamente, mantenimiento o cerrado).
 */
export function SiteStatusView({ settings }: { settings: SiteSettings }) {
  const { status, contact, social, brandName } = settings;
  if (status.mode === "live") return null;

  const copy = COPY[status.mode];
  const Icon = copy.icon;
  const formattedDate = formatDate(status.until);
  const whatsapp = whatsappHref(contact.whatsapp, `Hola, vi el sitio de ${brandName} y quiero más información.`);
  const activeSocial = socialNetworks.filter((network) => social[network.key]);

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <InteractiveGrid />

      <header className="relative mx-auto flex w-full max-w-[1280px] items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Logo />
        <ThemeToggle />
      </header>

      <main id="contenido" className="relative flex flex-1 items-center">
        <section aria-labelledby="site-status-title" className="mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-24">
          <span className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
            <Icon className="size-7 text-secondary" aria-hidden="true" />
          </span>
          <p className="mt-8 font-heading text-sm font-bold tracking-[0.2em] text-secondary">{copy.eyebrow}</p>
          <h1 id="site-status-title" className="type-h1 mt-4 text-balance">
            {copy.title}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed whitespace-pre-line text-body">
            {status.message ?? copy.description}
          </p>

          {formattedDate && (
            <p className="mt-6 text-sm text-body">
              <span className="font-semibold text-foreground">{copy.dateLabel}:</span>{" "}
              <time dateTime={status.until}>{formattedDate}</time>
            </p>
          )}

          {status.mode === "coming_soon" && status.until && <Countdown until={status.until} />}

          {(contact.email || whatsapp) && (
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              {contact.email && (
                <Button asChild size="lg">
                  <a href={`mailto:${contact.email}`}>
                    <Mail aria-hidden="true" />
                    {contact.email}
                  </a>
                </Button>
              )}
              {whatsapp && (
                <Button asChild size="lg" variant="outline">
                  <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                    <MessageCircle aria-hidden="true" />
                    WhatsApp
                  </a>
                </Button>
              )}
            </div>
          )}

          {activeSocial.length > 0 && (
            <ul className="mt-10 flex justify-center gap-2" aria-label="Redes sociales">
              {activeSocial.map(({ key, label, icon: SocialIcon }) => (
                <li key={key}>
                  <a
                    href={social[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex size-11 items-center justify-center rounded-full border border-border bg-card text-body transition-colors hover:border-secondary/40 hover:text-secondary"
                  >
                    <SocialIcon className="size-5" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="relative py-6 text-center text-sm text-body">
        © {brandName}
      </footer>
    </div>
  );
}
