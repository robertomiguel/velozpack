"use client";

import { EstadoTicketBadge } from "@/components/tickets/EstadoTicketBadge";
import { ESTADOS_TICKET } from "@/types";
import type { EstadoTicket } from "@/types";

interface Props {
  porEstado: Record<EstadoTicket, number>;
  total: number;
}

export function EstadoResumen({ porEstado, total }: Props) {
  return (
    <ul className="space-y-2.5">
      {ESTADOS_TICKET.map((estado) => {
        const cantidad = porEstado[estado.value];
        const porcentaje = total ? Math.round((cantidad / total) * 100) : 0;
        return (
          <li key={estado.value} className="flex items-center gap-3">
            <span className="w-28 shrink-0">
              <EstadoTicketBadge estado={estado.value} />
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-marca-500"
                style={{ width: `${porcentaje}%` }}
              />
            </div>
            <span className="w-10 shrink-0 text-right text-sm tabular-nums text-slate-700">
              {cantidad}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
