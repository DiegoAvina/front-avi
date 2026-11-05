import "server-only";
import type { LeadData, LeadKind } from "./schemas";

export type DeliveryResult = { delivered: true } | { delivered: false; reason: "not_configured" };

/**
 * Entrega de la solicitud al backend.
 *
 * FASE 3: el envío real todavía no existe. Esta función NO simula éxito:
 * informa explícitamente que el canal no está configurado.
 *
 * FASE 4: se reemplazará por un POST a `${API_URL}/api/v1/leads/{kind}` con
 * la llave de servicio, la IP del visitante y los datos validados (ver
 * docs/01-arquitectura.md §3).
 */
export async function deliverLead<K extends LeadKind>(kind: K, data: LeadData<K>): Promise<DeliveryResult> {
  void kind;
  void data;
  return { delivered: false, reason: "not_configured" };
}
