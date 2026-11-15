"use client";

import { useId, useReducer } from "react";
import {
  Bell,
  Check,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  Package,
  RotateCcw,
  Users,
  Workflow,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Demo interactiva del hero: un panel operativo de ejemplo que se puede usar
 * (cambiar de vista, aprobar solicitudes, cerrar órdenes, activar
 * automatizaciones). Todo vive en el estado del componente: no se envía ni se
 * guarda nada, y vuelve al inicio al recargar o con "Reiniciar".
 */

// ── Datos de ejemplo ────────────────────────────────────────────────────────

type RequestStatus = "pending" | "approved" | "rejected" | "progress";
type DemoRequest = { id: string; name: string; area: string; status: RequestStatus };
type Order = { id: string; asset: string; open: boolean };
type Flow = { id: string; name: string; detail: string; active: boolean };
type Tone = "success" | "info" | "warning" | "danger";

const REQUESTS: DemoRequest[] = [
  { id: "req-1", name: "Requisición de compra", area: "Compras", status: "approved" },
  { id: "req-2", name: "Orden de mantenimiento", area: "Planta", status: "progress" },
  { id: "req-3", name: "Alta de proveedor", area: "Finanzas", status: "pending" },
  { id: "req-4", name: "Compra de material", area: "Almacén", status: "pending" },
];
/** Solicitud que se resuelve desde la app móvil flotante. */
const MOBILE_REQUEST_ID = "req-4";

const ORDERS: Order[] = [
  { id: "OT-1042", asset: "Línea de empaque", open: true },
  { id: "OT-1041", asset: "Montacargas 3", open: true },
  { id: "OT-1039", asset: "Compresor norte", open: false },
  { id: "OT-1038", asset: "Cámara fría", open: true },
  { id: "OT-1035", asset: "Báscula de embarque", open: false },
];

const FLOWS: Flow[] = [
  { id: "billing", name: "Facturas a contabilidad", detail: "Al recibir un CFDI", active: true },
  { id: "stock", name: "Alerta de stock mínimo", detail: "Avisa a compras", active: true },
  { id: "report", name: "Reporte semanal", detail: "Lunes 8:00 a dirección", active: true },
  { id: "suppliers", name: "Validación de proveedores", detail: "Revisa RFC y documentos", active: false },
];

const TEAM = [
  { name: "Ana Torres", area: "Compras", load: 72 },
  { name: "Luis Méndez", area: "Planta", load: 54 },
  { name: "Sofía Ramírez", area: "Finanzas", load: 38 },
  { name: "Jorge Castillo", area: "Almacén", load: 88 },
];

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

const TONE_PILL: Record<Tone, string> = {
  success: "bg-success/10 text-success",
  info: "bg-secondary/10 text-secondary",
  warning: "bg-warning/10 text-warning",
  danger: "bg-destructive/10 text-destructive",
};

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
  toast: Toast;
  touched: boolean;
};

type Action =
  | { type: "view"; view: View }
  | { type: "period"; period: Period }
  | { type: "orderFilter"; filter: OrderFilter }
  | { type: "decide"; id: string; approve: boolean }
  | { type: "closeOrder"; id: string }
  | { type: "toggleFlow"; id: string }
  | { type: "reset" };

const INITIAL_STATE: State = {
  view: "summary",
  period: "week",
  orderFilter: "all",
  requests: REQUESTS,
  orders: ORDERS,
  flows: FLOWS,
  toast: { id: 0, title: "Flujo automatizado", detail: "Factura enviada a contabilidad", tone: "info" },
  touched: false,
};

function reducer(state: State, action: Action): State {
  const notify = (title: string, detail: string, tone: Tone): Toast => ({ id: state.toast.id + 1, title, detail, tone });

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
      return {
        ...state,
        touched: true,
        requests: state.requests.map((item) => (item.id === action.id ? { ...item, status } : item)),
        toast: notify(
          action.approve ? "Solicitud aprobada" : "Solicitud rechazada",
          `${request.name} · ${request.area}`,
          action.approve ? "success" : "danger",
        ),
      };
    }
    case "closeOrder": {
      const order = state.orders.find((item) => item.id === action.id);
      if (!order?.open) return state;
      return {
        ...state,
        touched: true,
        orders: state.orders.map((item) => (item.id === action.id ? { ...item, open: false } : item)),
        toast: notify("Orden cerrada", `${order.id} · ${order.asset}`, "success"),
      };
    }
    case "toggleFlow": {
      const flow = state.flows.find((item) => item.id === action.id);
      if (!flow) return state;
      return {
        ...state,
        touched: true,
        flows: state.flows.map((item) => (item.id === action.id ? { ...item, active: !item.active } : item)),
        toast: notify(flow.active ? "Automatización pausada" : "Automatización activada", flow.name, flow.active ? "warning" : "success"),
      };
    }
    case "reset":
      return {
        ...INITIAL_STATE,
        view: state.view,
        period: state.period,
        toast: notify("Demo reiniciada", "Los datos volvieron al estado inicial", "info"),
      };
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
        pressed ? "bg-surface text-foreground shadow-sm" : "text-body hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function PanelHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <p className="text-xs font-semibold text-foreground">{title}</p>
      {children}
    </div>
  );
}

type Kpi = { label: string; value: string; trend: string; icon: LucideIcon; view?: View };

function KpiCard({ kpi, onOpen }: { kpi: Kpi; onOpen: (view: View) => void }) {
  const { label, value, trend, icon: Icon, view } = kpi;
  const content = (
    <>
      <Icon className="size-4 text-secondary" aria-hidden="true" />
      <p className="mt-2 font-heading text-base font-extrabold text-foreground tabular-nums sm:text-lg">{value}</p>
      <p className="text-[0.6875rem] leading-tight font-medium text-body sm:truncate">{label}</p>
      <p className="mt-1 hidden truncate text-[0.625rem] text-body/70 sm:block">{trend}</p>
    </>
  );
  const base = "rounded-xl border border-border p-2.5 text-left sm:p-3";
  return view ? (
    <button
      type="button"
      onClick={() => onOpen(view)}
      className={cn(base, "transition-colors hover:border-secondary/40 hover:bg-muted/50")}
    >
      {content}
    </button>
  ) : (
    <div className={base}>{content}</div>
  );
}

function ActivityChart({ period, onPeriod }: { period: Period; onPeriod: (period: Period) => void }) {
  const { labels, values } = ACTIVITY[period];
  const max = Math.max(...values);

  return (
    <div className="rounded-xl border border-border p-3">
      <PanelHeading title="Tareas completadas">
        <div className="flex rounded-md bg-muted p-0.5">
          {(Object.keys(ACTIVITY) as Period[]).map((key) => (
            <ToggleChip key={key} pressed={period === key} onClick={() => onPeriod(key)}>
              {ACTIVITY[key].label}
            </ToggleChip>
          ))}
        </div>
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
                "w-full rounded-t-[3px] transition-[height,background-color] duration-500",
                index === values.length - 1 ? "bg-secondary" : "bg-highlight/45 group-hover/bar:bg-secondary",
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
        className={cn(button, "rounded-md border border-border font-semibold text-body transition-colors hover:border-destructive/40 hover:text-destructive")}
      >
        {size === "sm" ? <X className="size-3" aria-hidden="true" /> : "Rechazar"}
      </button>
      <button
        type="button"
        onClick={() => onDecide(true)}
        aria-label={`Aprobar: ${request.name}`}
        className={cn(button, "inline-flex items-center justify-center gap-1 rounded-md bg-secondary font-semibold text-secondary-foreground transition-opacity hover:opacity-90")}
      >
        {size === "sm" && <Check className="size-3" aria-hidden="true" />}
        Aprobar
      </button>
    </div>
  );
}

// ── Demo ────────────────────────────────────────────────────────────────────

export function DashboardVisual({ className }: { className?: string }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const idPrefix = useId();
  const tabId = (view: View) => `${idPrefix}-tab-${view}`;
  const panelId = (view: View) => `${idPrefix}-panel-${view}`;

  const pending = state.requests.filter((request) => request.status === "pending").length;
  const openOrders = state.orders.filter((order) => order.open).length;
  const activeFlows = state.flows.filter((flow) => flow.active).length;
  const cycleDays = (3.6 - activeFlows * 0.4).toFixed(1);
  const mobileRequest = state.requests.find((request) => request.id === MOBILE_REQUEST_ID)!;
  const visibleOrders = state.orders.filter((order) => state.orderFilter === "all" || order.open === (state.orderFilter === "open"));

  const kpis: Kpi[] = [
    { label: "Órdenes abiertas", value: String(openOrders), trend: `de ${state.orders.length} esta semana`, icon: Package, view: "orders" },
    { label: "Por aprobar", value: String(pending), trend: pending ? "Requieren revisión" : "Todo al día", icon: CheckCircle2 },
    { label: "Tiempo de ciclo", value: `${cycleDays} d`, trend: `${activeFlows} automatizaciones`, icon: Clock, view: "flows" },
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

  const ToastIcon = { success: Check, info: Zap, warning: Clock, danger: X }[state.toast.tone];

  return (
    <div
      role="region"
      aria-label="Demo interactiva de un panel de operación. Los datos son de ejemplo y no se guardan."
      className={cn("relative mx-auto w-full max-w-[640px]", className)}
    >
      {/* Detalles geométricos */}
      <div aria-hidden="true" className="absolute -top-6 -right-4 size-24 rounded-2xl border border-secondary/20 sm:-right-8" />
      <div aria-hidden="true" className="absolute -bottom-8 left-1/3 hidden size-16 rounded-full border border-highlight/30 sm:block" />
      <div aria-hidden="true" className="absolute top-1/2 -left-6 hidden size-3 rounded-sm bg-highlight sm:block" />

      {/* Ventana principal */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_24px_60px_-24px_rgb(16_42_67/0.35)]">
        <div className="flex items-center gap-2 border-b border-border bg-background/60 px-4 py-2.5">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-border" />
          <span aria-hidden="true" className="size-2.5 rounded-full bg-border" />
          <span aria-hidden="true" className="size-2.5 rounded-full bg-border" />
          <span className="ml-3 flex h-5 min-w-0 flex-1 items-center gap-1.5 rounded-md bg-muted px-2 text-[0.625rem] font-medium text-body">
            <span aria-hidden="true" className="size-1.5 shrink-0 animate-pulse rounded-full bg-success" />
            <span className="truncate">Demo interactiva · pruébala, nada se guarda</span>
          </span>
        </div>

        <div className="flex">
          {/* Barra lateral: pestañas */}
          <div
            role="tablist"
            aria-orientation="vertical"
            aria-label="Vistas del panel"
            onKeyDown={onTabKeyDown}
            className="flex w-12 shrink-0 flex-col items-center gap-3 bg-primary py-4 sm:w-14"
          >
            {VIEWS.map(({ id, label, icon: Icon }) => {
              const selected = state.view === id;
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
                    "flex size-8 items-center justify-center rounded-lg transition-colors",
                    selected ? "bg-white/10 text-highlight" : "text-white/45 hover:bg-white/5 hover:text-white/80",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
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
                {state.touched && (
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "reset" })}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-border px-2 text-[0.6875rem] font-semibold text-body transition-colors hover:text-foreground"
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    Reiniciar
                  </button>
                )}
                <span className="relative flex size-8 items-center justify-center rounded-lg border border-border text-body">
                  <Bell className="size-4" aria-hidden="true" />
                  {pending > 0 && (
                    <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[0.5625rem] font-bold text-white">
                      {pending}
                    </span>
                  )}
                  <span className="sr-only">{pending} solicitudes pendientes</span>
                </span>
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
                <ActivityChart period={state.period} onPeriod={(period) => dispatch({ type: "period", period })} />
                <ul className="divide-y divide-border rounded-xl border border-border">
                  {state.requests.map((request) => (
                    <li
                      key={request.id}
                      // En xl esta solicitud se resuelve desde la app móvil flotante.
                      className={cn("flex items-center justify-between gap-3 px-3 py-2", request.id === MOBILE_REQUEST_ID && "xl:hidden")}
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
                  <div className="flex rounded-md bg-muted p-0.5">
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
                </PanelHeading>
                <ul className="divide-y divide-border rounded-xl border border-border">
                  {visibleOrders.map((order) => (
                    <li key={order.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-foreground">{order.asset}</p>
                        <p className="text-[0.625rem] text-body tabular-nums">{order.id}</p>
                      </div>
                      {order.open ? (
                        <button
                          type="button"
                          onClick={() => dispatch({ type: "closeOrder", id: order.id })}
                          aria-label={`Cerrar orden ${order.id}`}
                          className="h-6 shrink-0 rounded-md border border-border px-2 text-[0.625rem] font-semibold text-body transition-colors hover:border-secondary/40 hover:text-secondary"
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
                <ul className="divide-y divide-border rounded-xl border border-border">
                  {state.flows.map((flow) => (
                    <li key={flow.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-foreground">{flow.name}</p>
                        <p className="truncate text-[0.625rem] text-body">{flow.detail}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={flow.active}
                        aria-label={flow.name}
                        onClick={() => dispatch({ type: "toggleFlow", id: flow.id })}
                        className={cn(
                          "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                          flow.active ? "bg-secondary" : "bg-input",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform",
                            flow.active && "translate-x-4",
                          )}
                        />
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="text-[0.625rem] text-body">Cada automatización activa reduce el tiempo de ciclo estimado.</p>
              </div>

              {/* Equipo */}
              <div
                role="tabpanel"
                id={panelId("team")}
                aria-labelledby={tabId("team")}
                className={cn("flex flex-col gap-3", state.view !== "team" && "invisible")}
              >
                <PanelHeading title="Carga de trabajo esta semana" />
                <ul className="space-y-3 rounded-xl border border-border p-3">
                  {TEAM.map((member) => (
                    <li key={member.name} className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[0.625rem] font-bold text-secondary"
                      >
                        {member.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between gap-2 text-[0.6875rem]">
                          <span className="truncate font-semibold text-foreground">{member.name}</span>
                          <span className="text-body tabular-nums">{member.load}%</span>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-muted">
                          <div
                            className={cn("h-full rounded-full", member.load > 80 ? "bg-warning" : "bg-secondary")}
                            style={{ width: `${member.load}%` }}
                          />
                        </div>
                        <p className="mt-0.5 text-[0.625rem] text-body">{member.area}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-center text-[0.6875rem] text-body sm:hidden">
        Demo interactiva: los datos son de ejemplo y no se guardan.
      </p>

      {/* Notificación flotante: refleja la última acción de la demo */}
      <div
        aria-live="polite"
        className="absolute -top-5 right-4 animate-float rounded-xl border border-border bg-surface px-3 py-2.5 shadow-lg shadow-primary/10 sm:-right-6"
      >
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
      <div className="absolute -bottom-16 -left-20 hidden w-40 animate-float-slow focus-within:[animation-play-state:paused] hover:[animation-play-state:paused] rounded-[1.4rem] border-[5px] border-primary bg-surface p-3 shadow-xl shadow-primary/20 xl:block">
        <div aria-hidden="true" className="mx-auto mb-2 h-1 w-10 rounded-full bg-border" />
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
