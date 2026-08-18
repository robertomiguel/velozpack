"use client";

import Link from "next/link";
import { DataTable } from "@/components/ui/DataTable";
import type { Columna } from "@/components/ui/DataTable";
import { formatFechaHora, formatMoneda, formatUbicacion } from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";
import { nombreCliente } from "@/store/selectors";
import { TIPOS_SERVICIO } from "@/types";
import type { Ticket } from "@/types";
import { EstadoTicketBadge } from "./EstadoTicketBadge";

interface Props {
  tickets: Ticket[];
  vacio?: { titulo: string; mensaje?: string };
}

export function TicketsTable({ tickets, vacio }: Props) {
  const clientes = useAppStore((state) => state.clientes);
  const empleados = useAppStore((state) => state.empleados);

  const columnas: Columna<Ticket>[] = [
    {
      key: "numero",
      header: "Envío",
      render: (ticket) => (
        <Link
          href={`/tickets/${ticket.id}`}
          className="font-medium text-marca-700 hover:underline"
        >
          {ticket.numero}
        </Link>
      ),
    },
    {
      key: "cliente",
      header: "Cliente",
      render: (ticket) => (
        <span className="text-slate-700">
          {nombreCliente(clientes, ticket.clienteId)}
        </span>
      ),
    },
    {
      key: "ruta",
      header: "Recorrido",
      render: (ticket) => (
        <div className="max-w-xs text-xs leading-relaxed">
          <p className="truncate text-slate-600">
            <span className="text-slate-400">De</span>{" "}
            {formatUbicacion(ticket.origen)}
          </p>
          <p className="truncate text-slate-600">
            <span className="text-slate-400">A</span>{" "}
            {formatUbicacion(ticket.destino)}
          </p>
        </div>
      ),
    },
    {
      key: "servicio",
      header: "Servicio",
      render: (ticket) => (
        <span className="text-xs text-slate-600">
          {TIPOS_SERVICIO.find((t) => t.value === ticket.tipoServicio)?.label}
        </span>
      ),
    },
    {
      key: "retiro",
      header: "Retiro",
      render: (ticket) => (
        <span className="whitespace-nowrap text-xs text-slate-600">
          {formatFechaHora(ticket.fechaRetiro)}
        </span>
      ),
    },
    {
      key: "cadete",
      header: "Cadete",
      render: (ticket) => {
        const cadete = empleados.find((e) => e.id === ticket.cadeteId);
        return (
          <span className={cadete ? "text-slate-700" : "text-slate-400"}>
            {cadete ? `${cadete.apellido}, ${cadete.nombre}` : "Sin asignar"}
          </span>
        );
      },
    },
    {
      key: "estado",
      header: "Estado",
      render: (ticket) => <EstadoTicketBadge estado={ticket.estado} />,
    },
    {
      key: "total",
      header: "Total",
      className: "text-right",
      render: (ticket) => (
        <span className="font-medium tabular-nums text-slate-800">
          {formatMoneda(ticket.costo.total)}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columnas={columnas}
      filas={tickets}
      vacio={{
        titulo: vacio?.titulo ?? "No hay envíos",
        mensaje: vacio?.mensaje ?? "Ajustá los filtros o cargá un envío nuevo.",
      }}
    />
  );
}
