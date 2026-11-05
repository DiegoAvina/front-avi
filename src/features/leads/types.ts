/** Resultado de una Server Action de formulario, serializable hacia el cliente. */
export type LeadActionResult =
  | { status: "success" }
  | { status: "invalid"; fieldErrors: Record<string, string[] | undefined> }
  /** Detectado como automatizado (honeypot o envío demasiado rápido). */
  | { status: "rejected" }
  /** El canal de envío aún no está habilitado (fase 3) o no está disponible. */
  | { status: "unavailable" };

/** Tiempo mínimo, en milisegundos, entre que se muestra el formulario y se envía. */
export const MIN_FILL_TIME_MS = 3000;
