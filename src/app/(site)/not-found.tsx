import { NotFoundContent } from "@/components/shared/not-found-content";

/** 404 dentro del sitio (p. ej. `notFound()` en un slug inexistente): hereda header y footer. */
export default function SiteNotFound() {
  return <NotFoundContent />;
}
