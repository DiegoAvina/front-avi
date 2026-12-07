import "server-only";

/**
 * Cliente HTTP de solo lectura para la API pública de Laravel (`/api/v1`).
 * Formato de respuesta: docs/06-api-reference.md.
 *
 * Se ejecuta solo en el servidor: `API_URL` no se expone al navegador.
 * La caché (`'use cache'` + `cacheTag`) se aplica en la capa que lo usa al
 * migrar las páginas, no aquí.
 */

export type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: ApiPaginationMeta;
};

export type ApiPaginationMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

export type ApiQuery = Record<string, string | number | boolean | undefined>;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly path: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Tiempo máximo de espera por solicitud. */
const TIMEOUT_MS = 10_000;

export function getApiBaseUrl(): string {
  const baseUrl = process.env.API_URL?.trim().replace(/\/$/, "");
  if (!baseUrl) throw new ApiError("API_URL no está configurada.", 0, "");
  return baseUrl;
}

/**
 * GET a la API. Lanza `ApiError` ante cualquier respuesta no exitosa para que
 * un build sin API falle de forma explícita en lugar de publicar páginas
 * vacías (docs/04-riesgos.md, R5). Usa `getOrNull` para detalles opcionales.
 */
export async function apiGet<T>(path: string, query: ApiQuery = {}): Promise<ApiEnvelope<T>> {
  const url = new URL(`${getApiBaseUrl()}/api/v1/${path.replace(/^\//, "")}`);
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) url.searchParams.set(key, typeof value === "boolean" ? (value ? "1" : "0") : String(value));
  }

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new ApiError(`No fue posible conectar con la API (${(error as Error).name}).`, 0, path);
  }

  const json = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || !json?.success) {
    throw new ApiError(json?.message ?? `La API respondió ${response.status}.`, response.status, path);
  }

  return json;
}

/** Igual que `apiGet`, pero devuelve `null` cuando el recurso no existe (404). */
export async function apiGetOrNull<T>(path: string): Promise<T | null> {
  try {
    return (await apiGet<T>(path)).data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Recorre todas las páginas de un listado (los catálogos son pequeños). */
export async function apiGetAll<T>(path: string, query: ApiQuery = {}): Promise<T[]> {
  const items: T[] = [];
  let page = 1;
  let lastPage = 1;

  do {
    const response = await apiGet<T[]>(path, { ...query, per_page: 50, page });
    items.push(...response.data);
    lastPage = response.meta?.last_page ?? 1;
    page++;
  } while (page <= lastPage);

  return items;
}
