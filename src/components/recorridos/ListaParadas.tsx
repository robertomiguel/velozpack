"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { PrioridadBadge } from "@/components/tickets/PrioridadBadge";
import { formatDuracion, formatHora, formatKm, formatUbicacion } from "@/lib/format";
import { ETIQUETA_PARADA } from "@/types";
import type { ColorBadge } from "@/components/ui/Badge";
import type { ParadaRuteada, TipoParada } from "@/types";

const TONO_ORDEN: Record<TipoParada, string> = {
  retiro: "bg-blue-600",
  entrega: "bg-marca-600",
  retorno: "bg-violet-600",
};

const COLOR_BADGE: Record<TipoParada, ColorBadge> = {
  retiro: "azul",
  entrega: "marca",
  retorno: "violeta",
};

/** La hoja de ruta propiamente dicha: qué hace el cadete y en qué orden. */
export function ListaParadas({ paradas }: { paradas: ParadaRuteada[] }) {
  return (
    <ol className="divide-y divide-slate-100">
      {paradas.map((parada) => (
        <li key={parada.id} className="flex gap-3 px-4 py-3">
          <span
            className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${TONO_ORDEN[parada.tipo]}`}
          >
            {parada.orden}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge color={COLOR_BADGE[parada.tipo]}>
                {ETIQUETA_PARADA[parada.tipo]}
              </Badge>
              <Link
                href={`/tickets/${parada.ticketId}`}
                className="text-sm font-medium text-marca-700 hover:underline"
              >
                {parada.numero}
              </Link>
              <PrioridadBadge prioridad={parada.prioridad} />
              {parada.demoraMin > 1 && (
                <Badge color="rojo">
                  {formatDuracion(parada.demoraMin)} tarde
                </Badge>
              )}
            </div>

            <p className="mt-1 truncate text-sm text-slate-700">
              {formatUbicacion(parada.ubicacion)}
            </p>
            <p className="truncate text-xs text-slate-500">
              {parada.cliente}
              {parada.ubicacion.contacto ? ` · ${parada.ubicacion.contacto}` : ""}
              {parada.ubicacion.telefono ? ` · ${parada.ubicacion.telefono}` : ""}
            </p>
            {parada.ubicacion.referencia && (
              <p className="truncate text-xs italic text-slate-400">
                {parada.ubicacion.referencia}
              </p>
            )}
          </div>

          <div className="shrink-0 text-right">
            <p className="text-sm font-medium tabular-nums text-slate-800">
              {formatHora(parada.llegadaEstimada)}
            </p>
            <p className="text-xs tabular-nums text-slate-500">
              +{formatKm(parada.distanciaTramoKm)}
            </p>
            <p className="text-xs tabular-nums text-slate-400">
              {formatKm(parada.distanciaAcumuladaKm)} acum.
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
