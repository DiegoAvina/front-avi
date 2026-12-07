"use client";

import { useEffect, useId, useReducer, useRef, useState } from "react";
import {
  Activity,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  Download,
  LayoutDashboard,
  Package,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Scale,
  Users,
  Workflow,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Demo interactiva del hero: un panel operativo de ejemplo, con estilo de
 * cristal, que se puede usar (cambiar de vista, aprobar solicitudes, crear y
 * cerrar órdenes, ejecutar automatizaciones, balancear la carga del equipo,
 * revisar notificaciones y simular actividad en vivo). Todo vive en el estado
 * del componente: no se envía ni se guarda nada, y vuelve al inicio al recargar
 * o con "Reiniciar".
 */

// ── Estilos de cristal ──────────────────────────────────────────────────────

/** Ventana principal y flotantes: vidrio esmerilado con brillo en el borde superior. */
const GLASS =
  "border border-white/70 bg-white/55 shadow-[inset_0_1px_0_rgb(255_255_255/0.8),0_24px_60px_-24px_rgb(16_42_67/0.35)] backdrop-blur-xl backdrop-saturate-150 dark:border-white/10 dark:bg-white/[0.045] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_24px_60px_-24px_rgb(0_0_0/0.6)]";
/** Tarjetas dentro de la ventana (sin blur propio: ya están sobre vidrio). */
const GLASS_CARD = "border border-white/80 bg-white/45 dark:border-white/10 dark:bg-white/[0.035]";
const GLASS_HOVER = "transition-colors hover:border-secondary/40 hover:bg-white/70 dark:hover:bg-white/[0.07]";
/** Fondos sutiles (pistas de barras, selectores). */
const GLASS_TRACK = "bg-slate-900/[0.06] dark:bg-white/[0.07]";

// ── Datos de ejemplo ────────────────────────────────────────────────────────

type RequestStatus = "pending" | "approved" | "rejected" | "progress";
type DemoRequest = { id: string; name: string; area: string; status: RequestStatus };
type Priority = "alta" | "media" | "baja";
type Order = { id: string; asset: string; open: boolean; priority: Priority };
type Flow = { id: string; name: string; detail: string; result: string; active: boolean; runs: number };
type Member = { name: string; area: string; load: number };
type Tone = "success" | "info" | "warning" | "danger";

const REQUESTS: DemoRequest[] = [
  { id: "req-1", name: "Requisición de compra", area: "Compras", status: "approved" },
  { id: "req-2", name: "Orden de mantenimiento", area: "Planta", status: "progress" },
  { id: "req-3", name: "Alta de proveedor", area: "Finanzas", status: "pending" },
  { id: "req-4", name: "Compra de material", area: "Almacén", status: "pending" },
];
/** Solicitud que se resuelve desde la app móvil flotante. */
const MOBILE_REQUEST_ID = "req-4";

/** Solicitudes que llegan durante la simulación en vivo. */
const INCOMING_REQUESTS = [
  { name: "Viáticos de visita", area: "Ventas" },
  { name: "Pago a proveedor", area: "Finanzas" },
  { name: "Cambio de turno", area: "Planta" },
  { name: "Reposición de EPP", area: "Almacén" },
];

const ORDERS: Order[] = [
  { id: "OT-1042", asset: "Línea de empaque", open: true, priority: "alta" },
  { id: "OT-1041", asset: "Montacargas 3", open: true, priority: "media" },
  { id: "OT-1039", asset: "Compresor norte", open: false, priority: "baja" },
  { id: "OT-1038", asset: "Cámara fría", open: true, priority: "alta" },
  { id: "OT-1035", asset: "Báscula de embarque", open: false, priority: "media" },
];
const NEW_ORDER_ASSETS = ["Banda transportadora 2", "Tablero eléctrico", "Caldera", "Elevador de carga"];
const PRIORITIES: Priority[] = ["alta", "media", "baja"];
const MAX_ORDERS = 6;

const FLOWS: Flow[] = [
  { id: "billing", name: "Facturas a contabilidad", detail: "Al recibir un CFDI", result: "Factura enviada a contabilidad", active: true, runs: 14 },
  { id: "stock", name: "Alerta de stock mínimo", detail: "Avisa a compras", result: "Orden de compra sugerida", active: true, runs: 6 },
  { id: "report", name: "Reporte semanal", detail: "Lunes 8:00 a dirección", result: "Reporte enviado a dirección", active: true, runs: 1 },
  { id: "suppliers", name: "Validación de proveedores", detail: "Revisa RFC y documentos", result: "Proveedor validado", active: false, runs: 0 },
];

const TEAM: Member[] = [
  { name: "Ana Torres", area: "Compras", load: 72 },
  { name: "Luis Méndez", area: "Planta", load: 54 },
  { name: "Sofía Ramírez", area: "Finanzas", load: 38 },
  { name: "Jorge Castillo", area: "Almacén", load: 88 },
];
const OVERLOAD = 80;

const ACTIVITY = {
  week: { label: "Semana", labels: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"], values: [58, 66, 61, 80, 74, 32, 18] },
  year: {
    label: "Año",
    labels: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
    values: [42, 58, 51, 66, 72, 61, 80, 74, 88, 83, 92, 86],
  },
} as const;
type Period = keyof typeof ACTIVITY;

const STATUS: Record<RequestStatus, { label: string; tone: Tone }> = {
  pending: { label: "Pendiente", tone: "warning" },
  approved: { label: "Aprobada", tone: "success" },
  rejected: { label: "Rechazada", tone: "danger" },
  progress: { label: "En proceso", tone: "info" },
};

const PRIORITY_TONE: Record<Priority, Tone> = { alta: "danger", media: "warning", baja: "info" };

const TONE_PILL: Record<Tone, string> = {
  success: "bg-success/10 text-success",
  info: "bg-secondary/10 text-secondary",
  warning: "bg-warning/10 text-warning",
  danger: "bg-destructive/10 text-destructive",
};

const TONE_ICON: Record<Tone, LucideIcon> = { success: Check, info: Zap, warning: Clock, danger: X };

type View = "summary" | "orders" | "flows" | "team";
const VIEWS: { id: View; label: string; icon: LucideIcon }[] = [
  { id: "summary", label: "Resumen general", icon: LayoutDashboard },
  { id: "orders", label: "Órdenes de trabajo", icon: Package },
  { id: "flows", label: "Automatizaciones", icon: Workflow },
  { id: "team", label: "Carga del equipo", icon: Users },
];

// ── Estado ──────────────────────────────────────────────────────────────────

type Toast = { id: number; title: string; detail: string; tone: Tone };
type OrderFilter = "all" | "open" | "closed";

type State = {
  view: View;
  period: Period;
  orderFilter: OrderFilter;
  requests: DemoRequest[];
  orders: Order[];
  flows: Flow[];
  team: Member[];
  toast: Toast;
  /** Últimas notificaciones (la más reciente primero). */
  history: Toast[];
  unread: number;
  /** Contador para ids de órdenes y solicitudes nuevas. */
  seq: number;
  touched: boolean;
};

type Action =
  | { type: "view"; view: View }
  | { type: "period"; period: Period }
  | { type: "orderFilter"; filter: OrderFilter }
  | { type: "decide"; id: string; approve: boolean }
  | { type: "closeOrder"; id: string }
  | { type: "newOrder" }
  | { type: "toggleFlow"; id: string }
  | { type: "runFlow"; id: string }
  | { type: "assign"; name: string }
  | { type: "balance" }
  | { type: "export" }
  | { type: "readAll" }
  | { type: "tick"; roll: number; pick: number }
  | { type: "reset" };

const INITIAL_TOAST: Toast = { id: 0, title: "Flujo automatizado", detail: "Factura enviada a contabilidad", tone: "info" };

const INITIAL_STATE: State = {
  view: "summary",
  period: "week",
  orderFilter: "all",
  requests: REQUESTS,
  orders: ORDERS,
  flows: FLOWS,
  team: TEAM,
  toast: INITIAL_TOAST,
  history: [INITIAL_TOAST],
  unread: 0,
  seq: 0,
  touched: false,
};

/** Aplica cambios y publica una notificación (toast + historial). */
function withToast(state: State, changes: Partial<State>, title: string, detail: string, tone: Tone): State {
  const toast: Toast = { id: state.toast.id + 1, title, detail, tone };
  return {
    ...state,
    ...changes,
    touched: true,
    toast,
    history: [toast, ...state.history].slice(0, 6),
    unread: state.unread + 1,
  };
}

function runFlow(state: State, flow: Flow): State {
  return withToast(
    state,
    { flows: state.flows.map((item) => (item.id === flow.id ? { ...item, runs: item.runs + 1 } : item)) },
    "Flujo ejecutado",
    flow.result,
    "info",
  );
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "view":
      return { ...state, view: action.view };
    case "period":
      return { ...state, period: action.period };
    case "orderFilter":
      return { ...state, orderFilter: action.filter };
    case "decide": {
      const request = state.requests.find((item) => item.id === action.id);
      if (request?.status !== "pending") return state;
      const status: RequestStatus = action.approve ? "approved" : "rejected";
      return withToast(
        state,
        { requests: state.requests.map((item) => (item.id === action.id ? { ...item, status } : item)) },
        action.approve ? "Solicitud aprobada" : "Solicitud rechazada",
        `${request.name} · ${request.area}`,
        action.approve ? "success" : "danger",
      );
    }
    case "closeOrder": {
      const order = state.orders.find((item) => item.id === action.id);
      if (!order?.open) return state;
      return withToast(
        state,
        { orders: state.orders.map((item) => (item.id === action.id ? { ...item, open: false } : item)) },
        "Orden cerrada",
        `${order.id} · ${order.asset}`,
        "success",
      );
    }
    case "newOrder": {
      const order: Order = {
        id: `OT-${1043 + state.seq}`,
        asset: NEW_ORDER_ASSETS[state.seq % NEW_ORDER_ASSETS.length],
        open: true,
        priority: PRIORITIES[state.seq % PRIORITIES.length],
      };
      return withToast(
        state,
        { orders: [order, ...state.orders].slice(0, MAX_ORDERS), seq: state.seq + 1, orderFilter: "all" },
        "Orden creada",
        `${order.id} · ${order.asset}`,
        "info",
      );
    }
    case "toggleFlow": {
      const flow = state.flows.find((item) => item.id === action.id);
      if (!flow) return state;
      return withToast(
        state,
        { flows: state.flows.map((item) => (item.id === action.id ? { ...item, active: !item.active } : item)) },
        flow.active ? "Automatización pausada" : "Automatización activada",
        flow.name,
        flow.active ? "warning" : "success",
      );
    }
    case "runFlow": {
      const flow = state.flows.find((item) => item.id === action.id);
      return flow?.active ? runFlow(state, flow) : state;
    }
    case "assign": {
      const member = state.team.find((item) => item.name === action.name);
      if (!member || member.load >= 100) return state;
      const load = Math.min(100, member.load + 10);
      return withToast(
        state,
        { team: state.team.map((item) => (item.name === member.name ? { ...item, load } : item)) },
        load > OVERLOAD ? "Sobrecarga detectada" : "Tarea asignada",
        `${member.name} · ${load}% de carga`,
        load > OVERLOAD ? "warning" : "success",
      );
    }
    case "balance": {
      const team = state.team.map((member) => ({ ...member }));
      // Mueve tareas del más cargado al menos cargado hasta acercarlos.
      for (let i = 0; i < 12; i++) {
        const sorted = [...team].sort((a, b) => b.load - a.load);
        const [max, min] = [sorted[0], sorted[sorted.length - 1]];
        if (max.load - min.load <= 15) break;
        max.load -= 5;
        min.load += 5;
      }
      return withToast(state, { team }, "Carga balanceada", "Tareas redistribuidas en el equipo", "success");
    }
    case "export":
      return withToast(state, {}, "Reporte exportado", `tareas_${ACTIVITY[state.period].label.toLowerCase()}.pdf`, "info");
    case "readAll":
      return { ...state, unread: 0 };
    case "tick": {
      // Evento simulado: un flujo se ejecuta, llega una solicitud o se cierra una orden.
      const activeFlows = state.flows.filter((flow) => flow.active);
      const pending = state.requests.filter((request) => request.status === "pending").length;
      const openOrders = state.orders.filter((order) => order.open);
      if (action.roll < 0.4 && activeFlows.length) {
        return runFlow(state, activeFlows[Math.floor(action.pick * activeFlows.length)]);
      }
      if (action.roll < 0.75 && pending < 3) {
        const incoming = INCOMING_REQUESTS[Math.floor(action.pick * INCOMING_REQUESTS.length)];
        const request: DemoRequest = { id: `req-live-${state.seq}`, ...incoming, status: "pending" };
        return withToast(
          { ...state, seq: state.seq + 1 },
          { requests: [request, ...state.requests] },
          "Nueva solicitud",
          `${request.name} · ${request.area}`,
          "warning",
        );
      }
      if (openOrders.length) {
        const order = openOrders[Math.floor(action.pick * openOrders.length)];
        return withToast(
          state,
          { orders: state.orders.map((item) => (item.id === order.id ? { ...item, open: false } : item)) },
          "Técnico cerró una orden",
          `${order.id} · ${order.asset}`,
          "success",
        );
      }
      return activeFlows.length ? runFlow(state, activeFlows[0]) : state;
    }
    case "reset": {
      const toast: Toast = { id: state.toast.id + 1, title: "Demo reiniciada", detail: "Los datos volvieron al estado inicial", tone: "info" };
      return { ...INITIAL_STATE, view: state.view, period: state.period, toast, history: [toast, ...INITIAL_STATE.history] };
    }
  }
}

// ── Piezas pequeñas ─────────────────────────────────────────────────────────

function Pill({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[0.625rem] font-semibold", TONE_PILL[tone])}>{children}</span>
  );
}

function ToggleChip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "rounded px-2 py-0.5 text-[0.625rem] font-semibold transition-colors",
        pressed ? "bg-white text-foreground shadow-sm dark:bg-white/15" : "text-body hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function MiniButton({ onClick, label, icon: Icon, children }: { onClick: () => void; label?: string; icon: LucideIcon; children?: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1 rounded-md px-2 text-[0.625rem] font-semibold text-body hover:text-secondary",
        GLASS_CARD,
        GLASS_HOVER,
      )}
    >
      <Icon className="size-3" aria-hidden="true" />
      {children}
    </button>
  );
}

function PanelHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <p className="text-xs font-semibold text-foreground">{title}</p>
      {children && <div className="flex items-center gap-1.5">{children}</div>}
    </div>
  );
}

type Kpi = { label: string; value: string; trend: string; icon: LucideIcon; view?: View };

function KpiCard({ kpi, onOpen }: { kpi: Kpi; onOpen: (view: View) => void }) {
  const { label, value, trend, icon: Icon, view } = kpi;
  const content = (
    <>
      <span className="flex size-7 items-center justify-center rounded-lg bg-secondary/10">
        <Icon className="size-4 text-secondary" aria-hidden="true" />
      </span>
      <p className="mt-2 font-heading text-base font-extrabold text-foreground tabular-nums sm:text-lg">{value}</p>
      <p className="text-[0.6875rem] leading-tight font-medium text-body sm:truncate">{label}</p>
      <p className="mt-1 hidden truncate text-[0.625rem] text-body/70 sm:block">{trend}</p>
    </>
  );
  const base = cn("rounded-xl p-2.5 text-left sm:p-3", GLASS_CARD);
  return view ? (
    <button type="button" onClick={() => onOpen(view)} className={cn(base, GLASS_HOVER)}>
      {content}
    </button>
  ) : (
    <div className={base}>{content}</div>
  );
}

function ActivityChart({ period, onPeriod, onExport }: { period: Period; onPeriod: (period: Period) => void; onExport: () => void }) {
  const { labels, values } = ACTIVITY[period];
  const max = Math.max(...values);

  return (
    <div className={cn("rounded-xl p-3", GLASS_CARD)}>
      <PanelHeading title="Tareas completadas">
        <div className={cn("flex rounded-md p-0.5", GLASS_TRACK)}>
          {(Object.keys(ACTIVITY) as Period[]).map((key) => (
            <ToggleChip key={key} pressed={period === key} onClick={() => onPeriod(key)}>
              {ACTIVITY[key].label}
            </ToggleChip>
          ))}
        </div>
        <MiniButton onClick={onExport} label="Exportar reporte" icon={Download} />
      </PanelHeading>
      <div
        role="img"
        aria-label={`Tareas completadas por ${ACTIVITY[period].label.toLowerCase()}: ${labels.map((label, i) => `${label} ${values[i]}`).join(", ")}.`}
        className="mt-3 flex h-20 items-end gap-1.5 sm:h-24"
      >
        {values.map((value, index) => (
          <div key={index} className="group/bar relative flex h-full flex-1 items-end">
            <span
              className={cn(
                "w-full rounded-t-[4px] bg-gradient-to-t transition-[height,opacity] duration-500",
                index === values.length - 1
                  ? "from-secondary to-highlight"
                  : "from-highlight/30 to-highlight/60 group-hover/bar:from-secondary group-hover/bar:to-highlight",
              )}
              style={{ height: `${(value / max) * 100}%` }}
            />
            <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 rounded bg-foreground px-1.5 py-0.5 text-[0.625rem] font-semibold whitespace-nowrap text-background opacity-0 transition-opacity group-hover/bar:opacity-100">
              {labels[index]}: {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function RequestActions({ request, onDecide, size = "sm" }: { request: DemoRequest; onDecide: (approve: boolean) => void; size?: "sm" | "xs" }) {
  if (request.status !== "pending") return <Pill tone={STATUS[request.status].tone}>{STATUS[request.status].label}</Pill>;
  const button = size === "sm" ? "h-6 px-2 text-[0.625rem]" : "h-6 flex-1 text-[0.625rem]";
  return (
    <div className={cn("flex gap-1.5", size === "xs" ? "w-full" : "shrink-0")}>
      <button
        type="button"
        onClick={() => onDecide(false)}
        aria-label={`Rechazar: ${request.name}`}
        className={cn(button, GLASS_CARD, "rounded-md font-semibold text-body transition-colors hover:border-destructive/40 hover:text-destructive")}
      >
        {size === "sm" ? <X className="size-3" aria-hidden="true" /> : "Rechazar"}
      </button>
      <button
        type="button"
        onClick={() => onDecide(true)}
        aria-label={`Aprobar: ${request.name}`}
        className={cn(
          button,
          "inline-flex items-center justify-center gap-1 rounded-md bg-secondary font-semibold text-secondary-foreground shadow-[0_4px_14px_-4px] shadow-secondary/60 transition-opacity hover:opacity-90",
        )}
      >
        {size === "sm" && <Check className="size-3" aria-hidden="true" />}
        Aprobar
      </button>
    </div>
  );
}

/** Centro de notificaciones: pendientes por aprobar + actividad reciente. */
function NotificationCenter({
  state,
  pending,
  onDecide,
  onOpen,
}: {
  state: State;
  pending: DemoRequest[];
  onDecide: (id: string) => (approve: boolean) => void;
  onOpen: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open) onOpen();
    setOpen(!open);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`Notificaciones: ${pending.length} solicitudes pendientes`}
        className={cn("relative flex size-8 items-center justify-center rounded-lg text-body hover:text-foreground", GLASS_CARD, GLASS_HOVER)}
      >
        <Bell className="size-4" aria-hidden="true" />
        {pending.length > 0 && (
          <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[0.5625rem] font-bold text-white">
            {pending.length}
          </span>
        )}
        {state.unread > 0 && pending.length === 0 && (
          <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-highlight ring-2 ring-white dark:ring-[#0d1433]" />
        )}
      </button>

      {open && (
        <div
          id={panelId}
          className={cn(
            "absolute top-10 right-0 z-30 w-64 rounded-xl p-3 duration-200 animate-in fade-in slide-in-from-top-1 sm:w-72",
            GLASS,
            "bg-white/95 backdrop-blur-2xl dark:bg-[#0d1433]/95",
          )}
        >
          <p className="text-[0.6875rem] font-semibold tracking-wider text-body/70 uppercase">Por aprobar</p>
          {pending.length ? (
            <ul className="mt-1.5 space-y-1.5">
              {pending.map((request) => (
                <li key={request.id} className={cn("flex items-center justify-between gap-2 rounded-lg px-2 py-1.5", GLASS_CARD)}>
                  <div className="min-w-0">
                    <p className="truncate text-[0.6875rem] font-semibold text-foreground">{request.name}</p>
                    <p className="text-[0.625rem] text-body">{request.area}</p>
                  </div>
                  <RequestActions request={request} onDecide={onDecide(request.id)} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1.5 text-[0.6875rem] text-body">Todo al día. 🎉</p>
          )}

          <p className="mt-3 text-[0.6875rem] font-semibold tracking-wider text-body/70 uppercase">Actividad reciente</p>
          <ul className="mt-1.5 space-y-2">
            {state.history.map((item) => {
              const Icon = TONE_ICON[item.tone];
              return (
                <li key={item.id} className="flex items-center gap-2">
                  <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-md", TONE_PILL[item.tone])}>
                    <Icon className="size-3" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[0.6875rem] font-semibold text-foreground">{item.title}</p>
                    <p className="truncate text-[0.625rem] text-body">{item.detail}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Simulación en vivo: genera un evento cada pocos segundos mientras está activa y visible. */
function useLiveSimulation(enabled: boolean, onTick: (roll: number, pick: number) => void) {
  const tickRef = useRef(onTick);
  useEffect(() => {
    tickRef.current = onTick;
  });

  useEffect(() => {
    if (!enabled) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") tickRef.current(Math.random(), Math.random());
    }, 3500);
    return () => window.clearInterval(interval);
  }, [enabled]);
}

// ── Demo ────────────────────────────────────────────────────────────────────

export function DashboardVisual({ className }: { className?: string }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const [live, setLive] = useState(false);
  const idPrefix = useId();
  const tabId = (view: View) => `${idPrefix}-tab-${view}`;
  const panelId = (view: View) => `${idPrefix}-panel-${view}`;

  useLiveSimulation(live, (roll, pick) => dispatch({ type: "tick", roll, pick }));

  const pendingRequests = state.requests.filter((request) => request.status === "pending");
  const pending = pendingRequests.length;
  const openOrders = state.orders.filter((order) => order.open).length;
  const activeFlows = state.flows.filter((flow) => flow.active).length;
  const totalRuns = state.flows.reduce((sum, flow) => sum + flow.runs, 0);
  const cycleDays = (3.6 - activeFlows * 0.4).toFixed(1);
  const overloaded = state.team.filter((member) => member.load > OVERLOAD).length;
  const mobileRequest = state.requests.find((request) => request.id === MOBILE_REQUEST_ID)!;
  const visibleOrders = state.orders.filter((order) => state.orderFilter === "all" || order.open === (state.orderFilter === "open"));
  const visibleRequests = state.requests.slice(0, 4);

  const kpis: Kpi[] = [
    { label: "Órdenes abiertas", value: String(openOrders), trend: `de ${state.orders.length} esta semana`, icon: Package, view: "orders" },
    { label: "Por aprobar", value: String(pending), trend: pending ? "Requieren revisión" : "Todo al día", icon: CheckCircle2 },
    { label: "Tiempo de ciclo", value: `${cycleDays} d`, trend: `${totalRuns} ejecuciones hoy`, icon: Clock, view: "flows" },
  ];

  const decide = (id: string) => (approve: boolean) => dispatch({ type: "decide", id, approve });
  const openView = (view: View) => dispatch({ type: "view", view });

  // Navegación con flechas entre pestañas (patrón WAI-ARIA tabs vertical).
  const onTabKeyDown = (event: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = VIEWS.findIndex((view) => view.id === state.view);
    const next = VIEWS[(index + step + VIEWS.length) % VIEWS.length].id;
    openView(next);
    document.getElementById(tabId(next))?.focus();
  };

  const ToastIcon = TONE_ICON[state.toast.tone];

  return (
    <div
      role="region"
      aria-label="Demo interactiva de un panel de operación. Los datos son de ejemplo y no se guardan."
      className={cn("relative mx-auto w-full max-w-[640px]", className)}
    >
      {/* Luces de color detrás del cristal (le dan profundidad al desenfoque) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-10 right-6 size-56 animate-float-slow rounded-full bg-highlight/35 blur-3xl dark:bg-highlight/25" />
        <div className="absolute bottom-0 -left-10 size-64 animate-float rounded-full bg-violet-500/25 blur-3xl dark:bg-violet-500/30" />
        <div className="absolute top-1/3 left-1/3 size-48 rounded-full bg-secondary/25 blur-3xl" />
      </div>

      {/* Detalles geométricos */}
      <div aria-hidden="true" className="absolute -top-6 -right-4 size-24 rounded-2xl border border-secondary/20 sm:-right-8" />
      <div aria-hidden="true" className="absolute -bottom-8 left-1/3 hidden size-16 rounded-full border border-highlight/30 sm:block" />
      <div aria-hidden="true" className="absolute top-1/2 -left-6 hidden size-3 rounded-sm bg-highlight sm:block" />

      {/* Ventana principal */}
      <div className={cn("relative rounded-2xl", GLASS)}>
        {/* Reflejo diagonal del cristal */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,rgb(255_255_255/0.45)_0%,transparent_38%,transparent_70%,rgb(255_255_255/0.12)_100%)] dark:bg-[linear-gradient(135deg,rgb(255_255_255/0.08)_0%,transparent_40%)]"
        />

        <div className="relative flex items-center gap-2 rounded-t-2xl border-b border-white/60 px-4 py-2.5 dark:border-white/10">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-[#ff5f57]/80" />
          <span aria-hidden="true" className="size-2.5 rounded-full bg-[#febc2e]/80" />
          <span aria-hidden="true" className="size-2.5 rounded-full bg-[#28c840]/80" />
          <span className={cn("ml-3 flex h-5 min-w-0 flex-1 items-center gap-1.5 rounded-md px-2 text-[0.625rem] font-medium text-body", GLASS_TRACK)}>
            <span aria-hidden="true" className="size-1.5 shrink-0 animate-pulse rounded-full bg-success" />
            <span className="truncate">Demo interactiva · pruébala, nada se guarda</span>
          </span>
        </div>

        <div className="relative flex">
          {/* Barra lateral: pestañas */}
          <div
            role="tablist"
            aria-orientation="vertical"
            aria-label="Vistas del panel"
            onKeyDown={onTabKeyDown}
            className="flex w-12 shrink-0 flex-col items-center gap-3 rounded-bl-2xl bg-primary/90 py-4 backdrop-blur-md sm:w-14 dark:bg-white/[0.04]"
          >
            {VIEWS.map(({ id, label, icon: Icon }) => {
              const selected = state.view === id;
              const badge = id === "orders" ? openOrders : id === "team" ? overloaded : 0;
              return (
                <button
                  key={id}
                  id={tabId(id)}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={panelId(id)}
                  tabIndex={selected ? 0 : -1}
                  title={label}
                  onClick={() => openView(id)}
                  className={cn(
                    "relative flex size-8 items-center justify-center rounded-lg transition-colors",
                    selected
                      ? "bg-white/15 text-highlight shadow-[inset_0_1px_0_rgb(255_255_255/0.15)]"
                      : "text-white/45 hover:bg-white/5 hover:text-white/80",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {badge > 0 && (
                    <span
                      aria-hidden="true"
                      className={cn("absolute -top-1 -right-1 size-2 rounded-full", id === "team" ? "bg-warning" : "bg-highlight")}
                    />
                  )}
                  <span className="sr-only">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="min-w-0 flex-1 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[0.6875rem] font-semibold tracking-wider text-body/70 uppercase">Operación</p>
                <p className="truncate font-heading text-sm font-bold text-foreground">
                  {VIEWS.find((view) => view.id === state.view)?.label}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={live}
                  aria-label="Simular actividad en vivo"
                  title={live ? "Detener simulación" : "Simular actividad en vivo"}
                  onClick={() => setLive(!live)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-[0.6875rem] font-semibold transition-colors",
                    live
                      ? "bg-destructive/90 text-white shadow-[0_4px_14px_-4px] shadow-destructive/60"
                      : cn(GLASS_CARD, GLASS_HOVER, "text-body hover:text-foreground"),
                  )}
                >
                  {live ? (
                    <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-white" />
                  ) : (
                    <Activity className="size-3.5" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">{live ? "En vivo" : "Simular"}</span>
                </button>
                {state.touched && (
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "reset" })}
                    className={cn("inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[0.6875rem] font-semibold text-body hover:text-foreground", GLASS_CARD, GLASS_HOVER)}
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    Reiniciar
                  </button>
                )}
                <NotificationCenter state={state} pending={pendingRequests} onDecide={decide} onOpen={() => dispatch({ type: "readAll" })} />
              </div>
            </div>

            {/* Todas las vistas comparten la misma celda: el alto no salta al cambiar de pestaña */}
            <div className="mt-4 grid [&>*]:col-start-1 [&>*]:row-start-1">
              {/* Resumen */}
              <div
                role="tabpanel"
                id={panelId("summary")}
                aria-labelledby={tabId("summary")}
                className={cn("space-y-3 sm:space-y-4", state.view !== "summary" && "invisible")}
              >
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {kpis.map((kpi) => (
                    <KpiCard key={kpi.label} kpi={kpi} onOpen={openView} />
                  ))}
                </div>
                <ActivityChart
                  period={state.period}
                  onPeriod={(period) => dispatch({ type: "period", period })}
                  onExport={() => dispatch({ type: "export" })}
                />
                <ul className={cn("divide-y divide-white/70 rounded-xl dark:divide-white/10", GLASS_CARD)}>
                  {visibleRequests.map((request) => (
                    <li
                      key={request.id}
                      // En xl esta solicitud se resuelve desde la app móvil flotante.
                      className={cn(
                        "flex items-center justify-between gap-3 px-3 py-2 duration-300 animate-in fade-in",
                        request.id === MOBILE_REQUEST_ID && "xl:hidden",
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-foreground">{request.name}</p>
                        <p className="text-[0.625rem] text-body">{request.area}</p>
                      </div>
                      <RequestActions request={request} onDecide={decide(request.id)} />
                    </li>
                  ))}
                </ul>
              </div>

              {/* Órdenes */}
              <div
                role="tabpanel"
                id={panelId("orders")}
                aria-labelledby={tabId("orders")}
                className={cn("flex flex-col gap-3", state.view !== "orders" && "invisible")}
              >
                <PanelHeading title={`${openOrders} abiertas de ${state.orders.length}`}>
                  <div className={cn("flex rounded-md p-0.5", GLASS_TRACK)}>
                    {(
                      [
                        ["all", "Todas"],
                        ["open", "Abiertas"],
                        ["closed", "Cerradas"],
                      ] as const
                    ).map(([filter, label]) => (
                      <ToggleChip
                        key={filter}
                        pressed={state.orderFilter === filter}
                        onClick={() => dispatch({ type: "orderFilter", filter })}
                      >
                        {label}
                      </ToggleChip>
                    ))}
                  </div>
                  <MiniButton onClick={() => dispatch({ type: "newOrder" })} label="Nueva orden" icon={Plus} />
                </PanelHeading>
                <ul className={cn("divide-y divide-white/70 rounded-xl dark:divide-white/10", GLASS_CARD)}>
                  {visibleOrders.map((order) => (
                    <li key={order.id} className="flex items-center justify-between gap-3 px-3 py-2 duration-300 animate-in fade-in">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-foreground">{order.asset}</p>
                        <p className="flex items-center gap-1.5 text-[0.625rem] text-body tabular-nums">
                          {order.id}
                          <span className={cn("rounded px-1 font-semibold capitalize", TONE_PILL[PRIORITY_TONE[order.priority]])}>
                            {order.priority}
                          </span>
                        </p>
                      </div>
                      {order.open ? (
                        <button
                          type="button"
                          onClick={() => dispatch({ type: "closeOrder", id: order.id })}
                          aria-label={`Cerrar orden ${order.id}`}
                          className={cn("h-6 shrink-0 rounded-md px-2 text-[0.625rem] font-semibold text-body hover:text-secondary", GLASS_CARD, GLASS_HOVER)}
                        >
                          Cerrar orden
                        </button>
                      ) : (
                        <Pill tone="success">Cerrada</Pill>
                      )}
                    </li>
                  ))}
                  {visibleOrders.length === 0 && <li className="px-3 py-6 text-center text-xs text-body">No hay órdenes en este filtro.</li>}
                </ul>
              </div>

              {/* Automatizaciones */}
              <div
                role="tabpanel"
                id={panelId("flows")}
                aria-labelledby={tabId("flows")}
                className={cn("flex flex-col gap-3", state.view !== "flows" && "invisible")}
              >
                <PanelHeading title={`${activeFlows} de ${state.flows.length} activas`}>
                  <Pill tone="info">Ciclo: {cycleDays} días</Pill>
                </PanelHeading>
                <ul className={cn("divide-y divide-white/70 rounded-xl dark:divide-white/10", GLASS_CARD)}>
                  {state.flows.map((flow) => (
                    <li key={flow.id} className="flex items-center justify-between gap-2 px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-foreground">{flow.name}</p>
                        <p className="truncate text-[0.625rem] text-body">
                          {flow.detail} · <span className="tabular-nums">{flow.runs}</span> ejecuciones
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => dispatch({ type: "runFlow", id: flow.id })}
                          disabled={!flow.active}
                          aria-label={`Ejecutar ahora: ${flow.name}`}
                          title="Ejecutar ahora"
                          className={cn(
                            "flex size-6 items-center justify-center rounded-md text-secondary disabled:cursor-not-allowed disabled:opacity-35",
                            GLASS_CARD,
                            GLASS_HOVER,
                          )}
                        >
                          <Play className="size-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={flow.active}
                          aria-label={flow.name}
                          onClick={() => dispatch({ type: "toggleFlow", id: flow.id })}
                          className={cn("relative h-5 w-9 rounded-full transition-colors", flow.active ? "bg-secondary" : GLASS_TRACK)}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "absolute top-0.5 left-0.5 flex size-4 items-center justify-center rounded-full bg-white shadow transition-transform",
                              flow.active && "translate-x-4",
                            )}
                          >
                            {!flow.active && <Pause className="size-2 text-body" />}
                          </span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="text-[0.625rem] text-body">Usa ▶ para ejecutar un flujo al momento. Cada automatización activa reduce el tiempo de ciclo.</p>
              </div>

              {/* Equipo */}
              <div
                role="tabpanel"
                id={panelId("team")}
                aria-labelledby={tabId("team")}
                className={cn("flex flex-col gap-3", state.view !== "team" && "invisible")}
              >
                <PanelHeading title="Carga de trabajo esta semana">
                  <MiniButton onClick={() => dispatch({ type: "balance" })} icon={Scale}>
                    Balancear
                  </MiniButton>
                </PanelHeading>
                <ul className={cn("space-y-2.5 rounded-xl p-3", GLASS_CARD)}>
                  {state.team.map((member) => {
                    const over = member.load > OVERLOAD;
                    return (
                      <li key={member.name} className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-highlight/25 to-secondary/25 text-[0.625rem] font-bold text-secondary ring-1 ring-white/80 dark:ring-white/10"
                        >
                          {member.name
                            .split(" ")
                            .map((part) => part[0])
                            .join("")}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between gap-2 text-[0.6875rem]">
                            <span className="truncate font-semibold text-foreground">{member.name}</span>
                            <span className={cn("tabular-nums", over ? "font-semibold text-warning" : "text-body")}>{member.load}%</span>
                          </div>
                          <div className={cn("mt-1 h-1.5 rounded-full", GLASS_TRACK)}>
                            <div
                              className={cn(
                                "h-full rounded-full bg-gradient-to-r transition-[width] duration-500",
                                over ? "from-warning/70 to-warning" : "from-highlight to-secondary",
                              )}
                              style={{ width: `${member.load}%` }}
                            />
                          </div>
                          <p className="mt-0.5 text-[0.625rem] text-body">{member.area}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => dispatch({ type: "assign", name: member.name })}
                          disabled={member.load >= 100}
                          aria-label={`Asignar tarea a ${member.name}`}
                          title="Asignar tarea"
                          className={cn(
                            "flex size-6 shrink-0 items-center justify-center rounded-md text-secondary disabled:opacity-35",
                            GLASS_CARD,
                            GLASS_HOVER,
                          )}
                        >
                          <Plus className="size-3" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="text-[0.625rem] text-body">
                  {overloaded ? `${overloaded} persona(s) con sobrecarga: prueba “Balancear”.` : "Carga equilibrada en todo el equipo."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-center text-[0.6875rem] text-body sm:hidden">
        Demo interactiva: los datos son de ejemplo y no se guardan.
      </p>

      {/* Notificación flotante: refleja la última acción de la demo */}
      <div aria-live={live ? "off" : "polite"} className={cn("absolute -top-5 right-4 z-20 animate-float rounded-xl px-3 py-2.5 sm:-right-6", GLASS)}>
        <div key={state.toast.id} className="flex items-center gap-2.5 duration-300 animate-in fade-in slide-in-from-top-1">
          <span className={cn("flex size-8 items-center justify-center rounded-lg", TONE_PILL[state.toast.tone])}>
            <ToastIcon className="size-4" aria-hidden="true" />
          </span>
          <div className="max-w-44">
            <p className="text-xs font-semibold text-foreground">{state.toast.title}</p>
            <p className="truncate text-[0.625rem] text-body">{state.toast.detail}</p>
          </div>
        </div>
      </div>

      {/* App móvil flotante: resuelve una solicitud y el panel se actualiza */}
      {/* Solo en xl: hay espacio lateral para que se superponga únicamente a la barra lateral */}
      <div
        className={cn(
          "absolute -bottom-16 -left-20 z-20 hidden w-40 animate-float-slow rounded-[1.4rem] border-[5px] border-primary/90 p-3 focus-within:[animation-play-state:paused] hover:[animation-play-state:paused] xl:block dark:border-white/15",
          GLASS,
        )}
      >
        <div aria-hidden="true" className="mx-auto mb-2 h-1 w-10 rounded-full bg-slate-900/15 dark:bg-white/20" />
        <p className="text-[0.625rem] font-semibold tracking-wider text-body/70 uppercase">Solicitud móvil</p>
        <p className="font-heading text-xs font-bold text-foreground">{mobileRequest.name}</p>
        <p className="text-[0.625rem] text-body">{mobileRequest.area} · $18,400</p>
        <div className="mt-3 flex">
          <RequestActions request={mobileRequest} onDecide={decide(mobileRequest.id)} size="xs" />
        </div>
      </div>
    </div>
  );
}
