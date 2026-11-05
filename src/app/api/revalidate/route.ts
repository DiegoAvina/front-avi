import { revalidateTag } from "next/cache";
import { verifyRevalidationRequest } from "@/features/revalidation/verify";

/**
 * Webhook de Laravel: invalida las etiquetas de caché del contenido que se
 * publicó o editó en el panel. Solo acepta peticiones firmadas con
 * `REVALIDATE_SECRET` (igual a `FRONTEND_REVALIDATE_SECRET` del backend).
 *
 * `expire: 0`: el contenido despublicado deja de mostrarse en la siguiente
 * visita, en lugar de servirse una vez más desde la caché.
 */
export async function POST(request: Request) {
  const body = await request.text();

  const result = verifyRevalidationRequest({
    secret: process.env.REVALIDATE_SECRET,
    signature: request.headers.get("x-revalidate-signature"),
    timestamp: request.headers.get("x-revalidate-timestamp"),
    body,
  });

  if (!result.ok) {
    return Response.json({ revalidated: false, error: result.error }, { status: result.status });
  }

  for (const tag of result.tags) {
    revalidateTag(tag, { expire: 0 });
  }

  return Response.json({ revalidated: true, tags: result.tags });
}
