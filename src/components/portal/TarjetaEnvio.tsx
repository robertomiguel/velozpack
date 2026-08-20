import Link from "next/link";
import { EstadoTicketBadge } from "@/components/tickets/EstadoTicketBadge";
import { formatFechaHora, formatMoneda, formatUbicacion } from "@/lib/format";
import type { Ticket } from "@/types";

/** Fila de la lista de envíos del cliente, pensada para tocar con el pulgar. */
export function TarjetaEnvio({ ticket }: { ticket: Ticket }) {
  return (
    <Link
      href={`/portal/envios/${ticket.id}`}
      className="block rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-slate-300 active:bg-slate-50"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">{ticket.numero}</p>
          <p className="font-mono text-xs text-slate-400">
            {ticket.codigoSeguimiento}
          </p>
        </div>
        <EstadoTicketBadge estado={ticket.estado} />
      </div>

      <div className="mt-3 space-y-1 text-sm">
        <p className="flex gap-2 text-slate-600">
          <span className="w-5 shrink-0 text-xs text-slate-400">De</span>
          <span className="min-w-0 truncate">{formatUbicacion(ticket.origen)}</span>
        </p>
        <p className="flex gap-2 text-slate-600">
          <span className="w-5 shrink-0 text-xs text-slate-400">A</span>
          <span className="min-w-0 truncate">{formatUbicacion(ticket.destino)}</span>
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
        <span className="text-xs text-slate-500">
          Retiro {formatFechaHora(ticket.fechaRetiro)}
        </span>
        <span className="text-sm font-semibold tabular-nums text-slate-800">
          {formatMoneda(ticket.costo.total)}
        </span>
      </div>
    </Link>
  );
}
