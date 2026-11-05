import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";

const suggestions = [
  { label: "Soluciones", href: "/soluciones" },
  { label: "Servicios IT", href: "/servicios" },
  { label: "Productos", href: "/productos" },
  { label: "Contacto", href: "/contacto" },
];

export function NotFoundContent() {
  return (
    <section aria-labelledby="not-found-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <Container className="relative py-24 text-center sm:py-32">
        <p className="font-heading text-sm font-bold tracking-[0.2em] text-secondary">ERROR 404</p>
        <h1 id="not-found-title" className="type-h1 mt-4">
          No encontramos esta página.
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-lg leading-relaxed text-body">
          Es posible que la dirección haya cambiado o que el enlace sea incorrecto.
        </p>
        <Button asChild size="lg" className="mt-9">
          <Link href="/">Volver al inicio</Link>
        </Button>
        <nav aria-label="Páginas sugeridas" className="mt-12">
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {suggestions.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-10 items-center gap-1.5 font-semibold text-secondary hover:underline">
                  {item.label}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </section>
  );
}
