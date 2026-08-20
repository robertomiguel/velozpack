"use client";

import Link from "next/link";
import { useState } from "react";
import { CambiarEstadoModal } from "@/components/tickets/CambiarEstadoModal";
import { EstadoTicketBadge } from "@/components/tickets/EstadoTicketBadge";
import { PrioridadBadge } from "@/components/tickets/PrioridadBadge";
import { TicketTimeline } from "@/components/tickets/TicketTimeline";
import { UbicacionResumen } from "@/components/tickets/UbicacionResumen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import {
  formatFechaHora,
  formatMoneda,
  formatNumero,
  formatUbicacion,
} from "@/lib/format";
import { nombreCliente } from "@/store/selectors";
import { useAppStore } from "@/store/useAppStore";
import {
  retornoPendiente,
  TIPOS_SERVICIO,
  TRANSICIONES_ESTADO,
  ubicacionDeRetorno,
} from "@/types";
import type { EstadoTicket } from "@/types";
import { ConfirmarRetornoModal } from "./ConfirmarRetornoModal";

/** Estados que el cadete resuelve desde la calle. El resto lo maneja la oficina. */
const DEL_CADETE: EstadoTicket[] = ["retirado", "en_transito", "entregado", "no_entregado"];

export function CadeteEnvioDetalle({ ticketId }: { ticketId: string }) {
  const sesion = useAppStore((state) => state.sesion);
  const clientes = useAppStore((state) => state.clientes);
  const ticket = useAppStore((state) => state.tickets.find((t) => t.id === ticketId));

  const [estadoDestino, setEstadoDestino] = useState<EstadoTicket | null>(null);
  const [confirmandoRetorno, setConfirmandoRetorno] = useState(false);

  if (!ticket || ticket.cadeteId !== sesion?.empleadoId) {
    return (
      <Card>
        <EmptyState
          titulo="Ese envío no es tuyo"
          mensaje="Solo ves los envíos que te asignaron."
          accion={
            <Link href="/cadete/envios">
              <Button variante="secundario">Ver mis envíos</Button>
            </Link>
          }
        />
      </Card>
    );
  }

  const siguientes = TRANSICIONES_ESTADO[ticket.estado].filter((estado) =>
    DEL_CADETE.includes(estado),
  );
  const conRetorno = retornoPendiente(ticket);
  const puedeConfirmarRetorno =
    conRetorno && (ticket.estado === "entregado" || ticket.estado === "no_entregado");

  const enEfectivo =
    ticket.formaPago === "efectivo_origen" || ticket.formaPago === "efectivo_destino";

  const datos = [
    {
      label: "Servicio",
      valor: TIPOS_SERVICIO.find((t) => t.value === ticket.tipoServicio)?.label ?? "—",
    },
    { label: "Bultos", valor: formatNumero(ticket.bultos) },
    { label: "Peso", valor: `${formatNumero(ticket.pesoKg)} kg` },
    { label: "Distancia", valor: `${formatNumero(ticket.distanciaKm)} km` },
  ];

  return (
    <div className="space-y-4">
      <Link
        href="/cadete/envios"
        className="inline-flex items-center gap-1 text-sm text-slate-500"
      >
        <Icon nombre="flecha" className="size-3.5 rotate-180" />
        Mis envíos
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            {ticket.numero}
          </h1>
          <p className="text-sm text-slate-500">
            {nombreCliente(clientes, ticket.clienteId)}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <EstadoTicketBadge estado={ticket.estado} />
          <PrioridadBadge prioridad={ticket.prioridad} />
        </div>
      </div>

      {enEfectivo && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800 ring-1 ring-inset ring-emerald-200">
          <strong>Cobrar {formatMoneda(ticket.costo.total)}</strong> en{" "}
          {ticket.formaPago === "efectivo_origen" ? "el retiro" : "la entrega"}.
        </p>
      )}

      {conRetorno && (
        <div className="rounded-lg bg-violet-50 px-3 py-2.5 text-sm text-violet-800 ring-1 ring-inset ring-violet-200">
          <p>
            {ticket.estado === "no_entregado"
              ? "No se pudo entregar: la mercadería vuelve."
              : "Este envío tiene retorno: algo tiene que volver."}
          </p>
          <p className="mt-1 font-medium">
            Volvé a {formatUbicacion(ubicacionDeRetorno(ticket))}
            {!ticket.ubicacionRetorno && " (el domicilio de retiro)"}.
          </p>
        </div>
      )}
      {ticket.retornoConfirmado && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          <Icon nombre="check" className="mr-1 inline size-4" />
          Retorno cumplido el {formatFechaHora(ticket.retornoConfirmado)}.
        </p>
      )}

      <Card titulo="Qué llevás">
        <p className="text-sm text-slate-800">{ticket.descripcion || "Sin detalle"}</p>
        {ticket.observaciones && (
          <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
            {ticket.observaciones}
          </p>
        )}
        <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-slate-100 pt-3">
          {datos.map((dato) => (
            <div key={dato.label}>
              <dt className="text-xs text-slate-500">{dato.label}</dt>
              <dd className="text-sm text-slate-800">{dato.valor}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card titulo="Retiro">
        <UbicacionResumen
          titulo="Domicilio"
          ubicacion={ticket.origen}
          fecha={ticket.fechaRetiro}
        />
      </Card>

      <Card titulo="Entrega">
        <UbicacionResumen
          titulo="Domicilio"
          ubicacion={ticket.destino}
          fecha={ticket.fechaEntregaReal ?? ticket.fechaEntregaEstimada}
        />
        {ticket.receptorNombre && (
          <p className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-600">
            Recibió <strong>{ticket.receptorNombre}</strong>
            {ticket.receptorDni ? ` (DNI ${ticket.receptorDni})` : ""}.
          </p>
        )}
        {ticket.motivoNoEntrega && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {ticket.motivoNoEntrega}
          </p>
        )}
      </Card>

      {(siguientes.length > 0 || puedeConfirmarRetorno) && (
        <div className="space-y-2">
          {siguientes.map((estado) => (
            <Button
              key={estado}
              variante={estado === "no_entregado" ? "peligro" : "primario"}
              className="min-h-11 w-full"
              onClick={() => setEstadoDestino(estado)}
            >
              {ETIQUETAS_ACCION[estado]}
            </Button>
          ))}
          {puedeConfirmarRetorno && (
            <Button
              variante="secundario"
              className="min-h-11 w-full"
              onClick={() => setConfirmandoRetorno(true)}
            >
              Dejé el retorno
            </Button>
          )}
        </div>
      )}

      <Card titulo="Movimientos">
        <TicketTimeline historial={ticket.historial} />
      </Card>

      {estadoDestino && (
        <CambiarEstadoModal
          key={estadoDestino}
          ticket={ticket}
          nuevoEstado={estadoDestino}
          onCerrar={() => setEstadoDestino(null)}
        />
      )}
      {confirmandoRetorno && (
        <ConfirmarRetornoModal
          ticket={ticket}
          onCerrar={() => setConfirmandoRetorno(false)}
        />
      )}
    </div>
  );
}

const ETIQUETAS_ACCION: Record<string, string> = {
  retirado: "Retiré el envío",
  en_transito: "Salgo a entregar",
  entregado: "Entregué",
  no_entregado: "No pude entregar",
};
