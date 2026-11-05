import { Container } from "@/components/layout/container";
import { Breadcrumbs } from "./breadcrumbs";

type FormPageLayoutProps = {
  breadcrumb: string;
  path: string;
  eyebrow: string;
  title: string;
  description: string;
  /** Columna informativa junto al formulario. */
  aside: React.ReactNode;
  children: React.ReactNode;
};

/** Plantilla de páginas comerciales: introducción + formulario + información de apoyo. */
export function FormPageLayout({ breadcrumb, path, eyebrow, title, description, aside, children }: FormPageLayoutProps) {
  return (
    <section aria-labelledby="page-title" className="relative">
      <div aria-hidden="true" className="bg-grid absolute inset-x-0 top-0 h-96 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <Container className="relative grid gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Breadcrumbs items={[{ label: breadcrumb, href: path }]} />
          <p className="eyebrow mt-8 mb-4">{eyebrow}</p>
          <h1 id="page-title" className="type-h1">
            {title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-body">{description}</p>
          <div className="mt-10">{aside}</div>
        </div>
        <div className="lg:col-span-7">{children}</div>
      </Container>
    </section>
  );
}

type NextStepsProps = { steps: { title: string; description: string }[] };

export function NextSteps({ steps }: NextStepsProps) {
  return (
    <div>
      <h2 className="text-base font-bold">¿Qué sucede después?</h2>
      <ol className="mt-5 space-y-5">
        {steps.map((step, index) => (
          <li key={step.title} className="flex gap-4">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-sm font-bold text-white">
              {index + 1}
            </span>
            <div>
              <p className="font-semibold text-foreground">{step.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-body">{step.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
