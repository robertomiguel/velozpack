"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import type { EstadoTicket, ParadaRuteada } from "@/types";

export interface AccionDisponible {
  label: string;
  estado?: EstadoTicket;
  /** El retorno no cambia el estado del envío: lo confirma aparte. */
  retorno?: boolean;
  variante?: "primario" | "secundario" | "peligro";
}

/**
 * Qué puede hacer el cadete parado en este punto, según en qué anda el envío.
 * Devuelve la acción principal primero.
 */
export function accionesDe(
  parada: ParadaRuteada,
  estado: EstadoTicket,
): AccionDisponible[] {
  if (parada.tipo === "retiro") {
    return estado === "asignado"
      ? [{ label: "Retiré el envío", estado: "retirado" }]
      : [];
  }

  if (parada.tipo === "entrega") {
    if (estado === "retirado") return [{ label: "Salgo a entregar", estado: "en_transito" }];
    if (estado === "en_transito") {
      return [
        { label: "Entregué", estado: "entregado" },
        { label: "No pude entregar", estado: "no_entregado", variante: "peligro" },
      ];
    }
    return [];
  }

  return estado === "entregado" || estado === "no_entregado"
    ? [{ label: "Dejé el retorno", retorno: true }]
    : [];
}

interface Props {
  parada: ParadaRuteada;
  estado: EstadoTicket;
  onAccion: (accion: AccionDisponible) => void;
}

export function AccionParada({ parada, estado, onAccion }: Props) {
  const acciones = accionesDe(parada, estado);

  if (!acciones.length) {
    return (
      <Link
        href={`/cadete/envios/${parada.ticketId}`}
        className="block w-full rounded-lg py-2 text-center text-sm font-medium text-slate-500 hover:bg-slate-50"
      >
        Ver el envío
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {acciones.map((accion, indice) => (
        <Button
          key={accion.label}
          variante={accion.variante ?? (indice === 0 ? "primario" : "secundario")}
          className="min-h-11 flex-1"
          onClick={() => onAccion(accion)}
        >
          {accion.label}
        </Button>
      ))}
    </div>
  );
}
