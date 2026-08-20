"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import type { ColorBadge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { PrioridadBadge } from "@/components/tickets/PrioridadBadge";
import { formatDuracion, formatHora, formatKm, formatUbicacion } from "@/lib/format";
import { ETIQUETA_PARADA } from "@/types";
import type { EstadoTicket, ParadaRuteada, TipoParada } from "@/types";
import { AccionParada } from "./AccionParada";
import type { AccionDisponible } from "./AccionParada";

const COLOR: Record<TipoParada, ColorBadge> = {
  retiro: "azul",
  entrega: "marca",
  retorno: "violeta",
};

const FONDO: Record<TipoParada, string> = {
  retiro: "bg-blue-600",
  entrega: "bg-marca-600",
  retorno: "bg-violet-600",
};

interface Props {
  parada: ParadaRuteada;
  estado: EstadoTicket;
  /** La primera parada del recorrido se muestra destacada. */
  proxima?: boolean;
  onAccion: (accion: AccionDisponible) => void;
}

export function ParadaCadete({ parada, estado, proxima = false, onAccion }: Props) {
  const direccion = parada.ubicacion;
  const mapa = `https://www.google.com/maps/search/?api=1&query=${parada.coordenada.lat},${parada.coordenada.lng}`;

  return (
    <article
      className={`rounded-xl border bg-white p-4 shadow-sm ${
        proxima ? "border-marca-300 ring-1 ring-marca-200" : "border-slate-200"
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${FONDO[parada.tipo]}`}
        >
          {parada.orden}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge color={COLOR[parada.tipo]}>{ETIQUETA_PARADA[parada.tipo]}</Badge>
            <Link
              href={`/cadete/envios/${parada.ticketId}`}
              className="text-sm font-semibold text-slate-900 hover:underline"
            >
              {parada.numero}
            </Link>
            <PrioridadBadge prioridad={parada.prioridad} />
            {parada.demoraMin > 1 && (
              <Badge color="rojo">{formatDuracion(parada.demoraMin)} tarde</Badge>
            )}
          </div>

          <p className="mt-1.5 text-sm font-medium text-slate-800">
            {formatUbicacion(direccion)}
          </p>
          <p className="text-xs text-slate-500">
            {[direccion.localidad, direccion.contacto, direccion.telefono]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {direccion.referencia && (
            <p className="mt-0.5 text-xs italic text-slate-500">{direccion.referencia}</p>
          )}

          <p className="mt-2 text-xs text-slate-500">
            {parada.bultos} {parada.bultos === 1 ? "bulto" : "bultos"} ·{" "}
            {parada.cliente}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-sm font-semibold tabular-nums text-slate-800">
            {formatHora(parada.llegadaEstimada)}
          </p>
          <p className="text-xs tabular-nums text-slate-400">
            {formatKm(parada.distanciaTramoKm)}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
        <a
          href={mapa}
          target="_blank"
          rel="noreferrer"
          aria-label="Abrir en el mapa"
          className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 active:bg-slate-200"
        >
          <Icon nombre="mapa" className="size-5" />
        </a>
        {direccion.telefono && (
          <a
            href={`tel:${direccion.telefono.replace(/\s/g, "")}`}
            aria-label="Llamar al contacto"
            className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 active:bg-slate-200"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="size-5">
              <path d="M2 4.5A2.5 2.5 0 0 1 4.5 2h1.2a1.5 1.5 0 0 1 1.45 1.11l.63 2.31a1.5 1.5 0 0 1-.5 1.55l-.9.73a11.6 11.6 0 0 0 5.42 5.42l.73-.9a1.5 1.5 0 0 1 1.55-.5l2.31.63A1.5 1.5 0 0 1 18 14.3v1.2a2.5 2.5 0 0 1-2.5 2.5h-.5C7.82 18 2 12.18 2 5v-.5Z" />
            </svg>
          </a>
        )}
        <div className="min-w-0 flex-1">
          <AccionParada parada={parada} estado={estado} onAccion={onAccion} />
        </div>
      </div>
    </article>
  );
}
