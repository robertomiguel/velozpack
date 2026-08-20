"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EstadoTicketBadge } from "@/components/tickets/EstadoTicketBadge";
import { PrioridadBadge } from "@/components/tickets/PrioridadBadge";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatFechaHora, formatUbicacion } from "@/lib/format";
import { tareasDeCadete } from "@/store/selectors";
import { useAppStore } from "@/store/useAppStore";
import { retornoPendiente } from "@/types";
import type { Ticket } from "@/types";

type Solapa = "pendientes" | "todos";

export function CadeteEnvios() {
  const sesion = useAppStore((state) => state.sesion);
  const tickets = useAppStore((state) => state.tickets);
  const [solapa, setSolapa] = useState<Solapa>("pendientes");

  const pendientes = useMemo(
    () => tareasDeCadete(tickets, sesion?.empleadoId),
    [tickets, sesion?.empleadoId],
  );
  const todos = useMemo(
    () =>
      tickets
        .filter((t) => t.cadeteId === sesion?.empleadoId)
        .sort((a, b) => b.fechaRetiro.localeCompare(a.fechaRetiro)),
    [tickets, sesion?.empleadoId],
  );

  const visibles = solapa === "pendientes" ? pendientes : todos;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold tracking-tight text-slate-900">
        Mis envíos
      </h1>

      <div className="flex gap-1 rounded-lg bg-slate-200/70 p-1">
        {(
          [
            { valor: "pendientes" as const, label: "Pendientes", total: pendientes.length },
            { valor: "todos" as const, label: "Todos", total: todos.length },
          ]
        ).map((opcion) => (
          <button
            key={opcion.valor}
            type="button"
            onClick={() => setSolapa(opcion.valor)}
            className={`min-h-9 flex-1 rounded-md px-3 text-sm font-medium transition-colors ${
              solapa === opcion.valor ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
          >
            {opcion.label}
            <span className="ml-1.5 text-xs text-slate-400">{opcion.total}</span>
          </button>
        ))}
      </div>

      {visibles.length ? (
        <div className="space-y-3">
          {visibles.map((ticket) => (
            <TarjetaEnvioCadete key={ticket.id} ticket={ticket} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white">
          <EmptyState titulo="No hay envíos para mostrar" />
        </div>
      )}
    </div>
  );
}

function TarjetaEnvioCadete({ ticket }: { ticket: Ticket }) {
  return (
    <Link
      href={`/cadete/envios/${ticket.id}`}
      className="block rounded-xl border border-slate-200 bg-white p-4 shadow-sm active:bg-slate-50"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-slate-900">{ticket.numero}</p>
        <EstadoTicketBadge estado={ticket.estado} />
      </div>

      <div className="mt-2 space-y-1 text-sm">
        <p className="flex gap-2 text-slate-600">
          <span className="w-5 shrink-0 text-xs text-slate-400">De</span>
          <span className="min-w-0 truncate">{formatUbicacion(ticket.origen)}</span>
        </p>
        <p className="flex gap-2 text-slate-600">
          <span className="w-5 shrink-0 text-xs text-slate-400">A</span>
          <span className="min-w-0 truncate">{formatUbicacion(ticket.destino)}</span>
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
        <PrioridadBadge prioridad={ticket.prioridad} />
        {retornoPendiente(ticket) && <Badge color="violeta">Retorno pendiente</Badge>}
        <span className="ml-auto text-xs text-slate-500">
          {formatFechaHora(ticket.fechaRetiro)}
        </span>
      </div>
    </Link>
  );
}
