import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { commercialLinks, companyLinks, legalLinks, productLinks, serviceLinks, solutionLinks } from "@/data/navigation";
import { siteConfig } from "@/lib/site-config";
import type { NavLink } from "@/types/content";
import { FacebookIcon, InstagramIcon, LinkedInIcon, YouTubeIcon } from "@/components/shared/social-icons";
import { Container } from "./container";
import { Logo } from "./logo";

const socialNetworks = [
  { key: "linkedin", label: "LinkedIn", Icon: LinkedInIcon },
  { key: "facebook", label: "Facebook", Icon: FacebookIcon },
  { key: "instagram", label: "Instagram", Icon: InstagramIcon },
  { key: "youtube", label: "YouTube", Icon: YouTubeIcon },
] as const;

function FooterColumn({ title, links }: { title: string; links: NavLink[] }) {
  return (
    <div>
      <h2 className="font-heading text-sm font-bold tracking-wide text-white">{title}</h2>
      <ul className="mt-4 space-y-1">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="inline-flex min-h-8 items-center text-sm text-white/70 transition-colors hover:text-white">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const { contact, social, brandName } = siteConfig;
  const activeSocial = socialNetworks.filter((network) => social[network.key]);

  return (
    <footer className="bg-primary text-white">
      <Container className="grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <Logo tone="inverse" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">
            Soluciones IT y productos digitales para que las empresas trabajen mejor, optimicen recursos y crezcan.
          </p>

          {(contact.email || contact.phone || contact.city) && (
            <ul className="mt-6 space-y-2 text-sm text-white/80">
              {contact.email && (
                <li>
                  <a href={`mailto:${contact.email}`} className="inline-flex min-h-8 items-center gap-2 hover:text-white">
                    <Mail className="size-4 text-highlight" aria-hidden="true" />
                    {contact.email}
                  </a>
                </li>
              )}
              {contact.phone && (
                <li>
                  <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="inline-flex min-h-8 items-center gap-2 hover:text-white">
                    <Phone className="size-4 text-highlight" aria-hidden="true" />
                    {contact.phone}
                  </a>
                </li>
              )}
              {contact.city && (
                <li className="inline-flex min-h-8 items-center gap-2">
                  <MapPin className="size-4 text-highlight" aria-hidden="true" />
                  {contact.city}
                </li>
              )}
            </ul>
          )}

          {activeSocial.length > 0 && (
            <ul className="mt-6 flex gap-2" aria-label="Redes sociales">
              {activeSocial.map(({ key, label, Icon }) => (
                <li key={key}>
                  <a
                    href={social[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${brandName} en ${label}`}
                    className="inline-flex size-11 items-center justify-center rounded-md border border-white/15 text-white/80 transition-colors hover:border-white/40 hover:text-white"
                  >
                    <Icon className="size-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Navegación del pie de página" className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8">
          <FooterColumn title="Soluciones" links={solutionLinks} />
          <FooterColumn title="Servicios IT" links={serviceLinks} />
          <FooterColumn title="Productos" links={productLinks} />
          <FooterColumn title="Empresa" links={[...companyLinks, ...commercialLinks]} />
        </nav>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-3 py-6 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {brandName}. Todos los derechos reservados.
          </p>
          <ul className="flex gap-6">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-8 items-center hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </footer>
  );
}
