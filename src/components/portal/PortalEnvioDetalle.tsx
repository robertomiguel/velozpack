"use client";

import Link from "next/link";
import { useState } from "react";
import { ApiError, portalApi } from "@/api";
import { CostoResumen } from "@/components/tickets/CostoResumen";
import { EstadoTicketBadge } from "@/components/tickets/EstadoTicketBadge";
import { TicketTimeline } from "@/components/tickets/TicketTimeline";
import { UbicacionResumen } from "@/components/tickets/UbicacionResumen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { formatNumero } from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";
import { TIPOS_SERVICIO } from "@/types";
import { CodigoSeguimiento } from "./CodigoSeguimiento";

export function PortalEnvioDetalle({ ticketId }: { ticketId: string }) {
  const sesion = useAppStore((state) => state.sesion);
  const notificar = useAppStore((state) => state.notificar);
  const ticket = useAppStore((state) =>
    state.tickets.find((t) => t.id === ticketId),
  );
  const [confirmando, setConfirmando] = useState(false);

  // Un envío de otra cuenta no existe para este cliente.
  if (!ticket || ticket.clienteId !== sesion?.clienteId) {
    return (
      <Card>
        <EmptyState
          titulo="Envío no encontrado"
          accion={
            <Link href="/portal">
              <Button variante="secundario">Volver a mis envíos</Button>
            </Link>
          }
        />
      </Card>
    );
  }

  const cancelable = ticket.estado === "a_confirmar" || ticket.estado === "pendiente";

  const cancelar = async () => {
    try {
      await portalApi.cancelarPedido(ticket.id, sesion.clienteId!);
      notificar(`Envío ${ticket.numero} cancelado.`, "info");
      setConfirmando(false);
    } catch (problema) {
      notificar(
        problema instanceof ApiError ? problema.message : "No se pudo cancelar.",
        "error",
      );
      setConfirmando(false);
    }
  };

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
        href="/portal"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"
      >
        <Icon nombre="flecha" className="size-3.5 rotate-180" />
        Mis envíos
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            {ticket.numero}
          </h1>
          <p className="text-sm text-slate-500">
            {ticket.descripcion || "Sin descripción"}
          </p>
        </div>
        <EstadoTicketBadge estado={ticket.estado} />
      </div>

      {ticket.estado === "a_confirmar" && (
        <p className="rounded-lg bg-marca-50 px-3 py-2 text-sm text-marca-800 ring-1 ring-inset ring-marca-200">
          Estamos revisando el pedido. El precio de abajo es una estimación: te lo
          confirmamos antes de salir a retirar.
        </p>
      )}

      <CodigoSeguimiento codigo={ticket.codigoSeguimiento} />

      <Card titulo="Recorrido">
        <div className="grid gap-5 sm:grid-cols-2">
          <UbicacionResumen
            titulo="Retiro"
            ubicacion={ticket.origen}
            fecha={ticket.fechaRetiro}
          />
          <UbicacionResumen
            titulo="Entrega"
            ubicacion={ticket.destino}
            fecha={ticket.fechaEntregaReal ?? ticket.fechaEntregaEstimada}
          />
          {ticket.ubicacionRetorno && (
            <UbicacionResumen titulo="Retorno" ubicacion={ticket.ubicacionRetorno} />
          )}
        </div>
      </Card>

      <Card titulo="Datos del envío">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
          {datos.map((dato) => (
            <div key={dato.label}>
              <dt className="text-xs text-slate-500">{dato.label}</dt>
              <dd className="text-sm text-slate-800">{dato.valor}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card titulo={ticket.estado === "a_confirmar" ? "Precio estimado" : "Precio"}>
        <CostoResumen costo={ticket.costo} compacto />
      </Card>

      <Card titulo="Seguimiento">
        <TicketTimeline historial={ticket.historial} conUsuario={false} />
      </Card>

      {cancelable && (
        <Button
          variante="peligro"
          className="w-full"
          onClick={() => setConfirmando(true)}
        >
          Cancelar este envío
        </Button>
      )}

      {confirmando && (
        <ConfirmDialog
          titulo="Cancelar envío"
          mensaje={`Se va a cancelar el envío ${ticket.numero}. No se puede deshacer.`}
          textoConfirmar="Sí, cancelar"
          onConfirmar={cancelar}
          onCancelar={() => setConfirmando(false)}
        />
      )}
    </div>
  );
}
