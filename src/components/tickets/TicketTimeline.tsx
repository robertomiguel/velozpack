import { formatFechaHora } from "@/lib/format";
import { ESTADOS_TICKET } from "@/types";
import type { EventoTicket } from "@/types";

interface Props {
  historial: EventoTicket[];
  /** En el portal del cliente no se muestra quién de la empresa hizo el cambio. */
  conUsuario?: boolean;
}

export function TicketTimeline({ historial, conUsuario = true }: Props) {
  if (!historial.length) {
    return <p className="text-sm text-slate-500">Sin movimientos registrados.</p>;
  }

  return (
    <ol className="relative space-y-4 border-l border-slate-200 pl-5">
      {[...historial].reverse().map((evento, indice) => (
        <li key={evento.id} className="relative">
          <span
            className={`absolute -left-[27px] top-1 size-3 rounded-full ring-4 ring-white ${
              indice === 0 ? "bg-marca-600" : "bg-slate-300"
            }`}
          />
          <p className="text-sm font-medium text-slate-800">
            {ESTADOS_TICKET.find((e) => e.value === evento.estado)?.label ??
              evento.estado}
          </p>
          <p className="text-xs text-slate-500">
            {formatFechaHora(evento.fecha)}
            {conUsuario ? ` · ${evento.usuario}` : ""}
          </p>
          {evento.nota && (
            <p className="mt-0.5 text-xs text-slate-600">{evento.nota}</p>
          )}
        </li>
      ))}
    </ol>
  );
}
