import { Bell, CheckCircle2, Clock, LayoutDashboard, Package, Users, Workflow, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Composición visual del hero: un panel administrativo ilustrativo con
 * indicadores, gráfica, flujo de aprobaciones y una app móvil flotante.
 * Es una ilustración (role="img"): las cifras no representan datos reales.
 */

const kpis = [
  { label: "Órdenes abiertas", value: "128", trend: "12 nuevas hoy", icon: Package },
  { label: "Aprobaciones", value: "24", trend: "8 pendientes", icon: CheckCircle2 },
  { label: "Tiempo de ciclo", value: "2.4 d", trend: "Meta: 3 días", icon: Clock },
];

const bars = [42, 58, 51, 66, 72, 61, 80, 74, 88, 83, 92, 86];

const workflowRows = [
  { name: "Requisición de compra", area: "Compras", status: "Aprobada", tone: "success" },
  { name: "Orden de mantenimiento", area: "Planta", status: "En proceso", tone: "info" },
  { name: "Alta de proveedor", area: "Finanzas", status: "Revisión", tone: "warning" },
] as const;

const toneClass = {
  success: "bg-success/10 text-success",
  info: "bg-secondary/10 text-secondary",
  warning: "bg-warning/10 text-warning",
} as const;

export function DashboardVisual({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Ilustración de un panel de control empresarial con indicadores operativos, una gráfica de actividad, un flujo de aprobaciones y una aplicación móvil."
      className={cn("relative mx-auto w-full max-w-[640px] select-none", className)}
    >
      {/* Detalles geométricos */}
      <div aria-hidden="true" className="absolute -top-6 -right-4 size-24 rounded-2xl border border-secondary/20 sm:-right-8" />
      <div aria-hidden="true" className="absolute -bottom-8 left-1/3 size-16 rounded-full border border-highlight/30" />
      <div aria-hidden="true" className="absolute top-1/2 -left-6 hidden size-3 rounded-sm bg-highlight sm:block" />

      {/* Ventana principal */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_24px_60px_-24px_rgb(16_42_67/0.35)]">
        <div className="flex items-center gap-2 border-b border-border bg-background/60 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-[#e2e8f0]" />
          <span className="size-2.5 rounded-full bg-[#e2e8f0]" />
          <span className="size-2.5 rounded-full bg-[#e2e8f0]" />
          <span className="ml-3 h-5 flex-1 rounded-md bg-muted" />
        </div>

        <div className="flex">
          {/* Barra lateral */}
          <div className="hidden w-14 shrink-0 flex-col items-center gap-3 border-r border-border bg-primary py-4 sm:flex">
            <span className="flex size-8 items-center justify-center rounded-lg bg-white/10 text-highlight">
              <LayoutDashboard className="size-4" />
            </span>
            {[Package, Workflow, Users].map((Icon, index) => (
              <span key={index} className="flex size-8 items-center justify-center rounded-lg text-white/45">
                <Icon className="size-4" />
              </span>
            ))}
          </div>

          <div className="min-w-0 flex-1 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[0.6875rem] font-semibold tracking-wider text-body/70 uppercase">Operación</p>
                <p className="font-heading text-sm font-bold text-foreground">Resumen general</p>
              </div>
              <span className="flex size-8 items-center justify-center rounded-lg border border-border text-body">
                <Bell className="size-4" />
              </span>
            </div>

            {/* Indicadores */}
            <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
              {kpis.map(({ label, value, trend, icon: Icon }) => (
                <div key={label} className="rounded-xl border border-border p-2.5 sm:p-3">
                  <Icon className="size-4 text-secondary" />
                  <p className="mt-2 font-heading text-base font-extrabold text-foreground sm:text-lg">{value}</p>
                  <p className="truncate text-[0.6875rem] font-medium text-body">{label}</p>
                  <p className="mt-1 hidden truncate text-[0.625rem] text-body/70 sm:block">{trend}</p>
                </div>
              ))}
            </div>

            {/* Gráfica */}
            <div className="mt-3 rounded-xl border border-border p-3 sm:mt-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-foreground">Actividad semanal</p>
                <div className="flex gap-1">
                  <span className="h-1.5 w-4 rounded-full bg-secondary" />
                  <span className="h-1.5 w-4 rounded-full bg-highlight/50" />
                </div>
              </div>
              <div className="mt-3 flex h-20 items-end gap-1.5 sm:h-24">
                {bars.map((height, index) => (
                  <span
                    key={index}
                    className={cn("flex-1 rounded-t-[3px]", index % 3 === 2 ? "bg-secondary" : "bg-highlight/45")}
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            </div>

            {/* Flujo de aprobaciones */}
            <div className="mt-3 divide-y divide-border rounded-xl border border-border sm:mt-4">
              {workflowRows.map((row) => (
                <div key={row.name} className="flex items-center justify-between gap-3 px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">{row.name}</p>
                    <p className="text-[0.625rem] text-body">{row.area}</p>
                  </div>
                  <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[0.625rem] font-semibold", toneClass[row.tone])}>
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Notificación flotante: automatización */}
      <div className="absolute -top-5 right-4 flex animate-float items-center gap-2.5 rounded-xl border border-border bg-surface px-3 py-2.5 shadow-lg shadow-primary/10 sm:-right-6">
        <span className="flex size-8 items-center justify-center rounded-lg bg-success/10 text-success">
          <Zap className="size-4" />
        </span>
        <div>
          <p className="text-xs font-semibold text-foreground">Flujo automatizado</p>
          <p className="text-[0.625rem] text-body">Factura enviada a contabilidad</p>
        </div>
      </div>

      {/* App móvil flotante */}
      {/* Solo en xl: hay espacio lateral para que se superponga únicamente a la barra lateral */}
      <div className="absolute -bottom-16 -left-20 hidden w-36 animate-float-slow rounded-[1.4rem] border-[5px] border-primary bg-surface p-3 shadow-xl shadow-primary/20 xl:block">
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-border" />
        <p className="text-[0.625rem] font-semibold tracking-wider text-body/70 uppercase">Solicitud</p>
        <p className="font-heading text-xs font-bold text-foreground">Compra de material</p>
        <div className="mt-2 space-y-1.5">
          <span className="block h-1.5 w-full rounded-full bg-muted" />
          <span className="block h-1.5 w-3/4 rounded-full bg-muted" />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-1.5">
          <span className="rounded-md border border-border py-1 text-center text-[0.625rem] font-semibold text-body">Rechazar</span>
          <span className="rounded-md bg-secondary py-1 text-center text-[0.625rem] font-semibold text-white">Aprobar</span>
        </div>
      </div>
    </div>
  );
}
