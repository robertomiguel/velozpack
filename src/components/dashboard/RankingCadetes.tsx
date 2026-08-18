"use client";

import { EmptyState } from "@/components/ui/EmptyState";
import { formatMoneda } from "@/lib/format";
import type { LiquidacionCadete } from "@/types";

export function RankingCadetes({
  liquidaciones,
}: {
  liquidaciones: LiquidacionCadete[];
}) {
  const conActividad = liquidaciones.filter((l) => l.envios > 0).slice(0, 5);

  if (!conActividad.length) {
    return <EmptyState titulo="Todavía no hay envíos asignados a cadetes" />;
  }

  const maximo = Math.max(...conActividad.map((l) => l.facturado), 1);

  return (
    <ul className="space-y-3">
      {conActividad.map((liquidacion, indice) => (
        <li key={liquidacion.cadeteId}>
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <p className="text-sm text-slate-700">
              <span className="mr-1.5 text-xs text-slate-400">#{indice + 1}</span>
              {liquidacion.cadete}
            </p>
            <p className="text-sm font-medium tabular-nums text-slate-800">
              {formatMoneda(liquidacion.facturado)}
            </p>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-slate-700"
              style={{ width: `${(liquidacion.facturado / maximo) * 100}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {liquidacion.envios} envíos · {liquidacion.entregados} entregados ·
            comisión {formatMoneda(liquidacion.comision)}
          </p>
        </li>
      ))}
    </ul>
  );
}
