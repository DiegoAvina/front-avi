/** Resultado de una Server Action de formulario, serializable hacia el cliente. */
export type LeadActionResult =
  | { status: "success" }
  | { status: "invalid"; fieldErrors: Record<string, string[] | undefined> }
  /** Detectado como automatizado (honeypot o envío demasiado rápido). */
  | { status: "rejected" }
  /** El canal de envío no está configurado (falta API_URL o API_SERVICE_KEY). */
  | { status: "unavailable" }
  /** Demasiados envíos desde el mismo visitante o correo (HTTP 429 del backend). */
  | { status: "rate_limited" }
  /** El backend no respondió o respondió con un error inesperado. */
  | { status: "failed" };

/** Tiempo mínimo, en milisegundos, entre que se muestra el formulario y se envía. */
export const MIN_FILL_TIME_MS = 3000;
