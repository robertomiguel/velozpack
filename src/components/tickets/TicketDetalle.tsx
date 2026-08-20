"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, ticketsApi } from "@/api";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { formatFechaHora, formatNumero } from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";
import {
  ESTADOS_TICKET,
  FORMAS_PAGO,
  retornoPendiente,
  PRIORIDADES,
  TIPOS_SERVICIO,
  TRANSICIONES_ESTADO,
  ZONAS,
} from "@/types";
import type { EstadoTicket } from "@/types";
import { ConfirmarRetornoModal } from "@/components/cadete/ConfirmarRetornoModal";
import { AsignarCadeteModal } from "./AsignarCadeteModal";
import { CambiarEstadoModal } from "./CambiarEstadoModal";
import { CostoResumen } from "./CostoResumen";
import { EstadoTicketBadge } from "./EstadoTicketBadge";
import { TicketFormModal } from "./TicketFormModal";
import { TicketTimeline } from "./TicketTimeline";
import { UbicacionResumen } from "./UbicacionResumen";

export function TicketDetalle({ ticketId }: { ticketId: string }) {
  const router = useRouter();
  const ticket = useAppStore((state) =>
    state.tickets.find((t) => t.id === ticketId),
  );
  const clientes = useAppStore((state) => state.clientes);
  const empleados = useAppStore((state) => state.empleados);
  const tiposVehiculo = useAppStore((state) => state.tiposVehiculo);
  const notificar = useAppStore((state) => state.notificar);

  const [editando, setEditando] = useState(false);
  const [asignando, setAsignando] = useState(false);
  const [estadoDestino, setEstadoDestino] = useState<EstadoTicket | null>(null);
  const [confirmarBaja, setConfirmarBaja] = useState(false);
  const [confirmarRetorno, setConfirmarRetorno] = useState(false);

  if (!ticket) {
    return (
      <Card>
        <EmptyState
          titulo="Envío no encontrado"
          mensaje="Puede que se haya eliminado."
          accion={
            <Link href="/tickets">
              <Button variante="secundario">Volver a envíos</Button>
            </Link>
          }
        />
      </Card>
    );
  }

  const cliente = clientes.find((c) => c.id === ticket.clienteId);
  const cadete = empleados.find((e) => e.id === ticket.cadeteId);
  const vehiculo = tiposVehiculo.find((v) => v.id === cadete?.tipoVehiculoId);
  const siguientes = TRANSICIONES_ESTADO[ticket.estado];
  const editable = ticket.estado !== "entregado" && ticket.estado !== "cancelado";

  const eliminar = async () => {
    try {
      await ticketsApi.eliminar(ticket.id);
      notificar(`Envío ${ticket.numero} eliminado.`, "info");
      router.push("/tickets");
    } catch (problema) {
      notificar(
        problema instanceof ApiError ? problema.message : "No se pudo eliminar.",
        "error",
      );
      setConfirmarBaja(false);
    }
  };

  const datos: { label: string; valor: string }[] = [
    { label: "Cliente", valor: cliente?.razonSocial ?? "—" },
    {
      label: "Servicio",
      valor:
        TIPOS_SERVICIO.find((t) => t.value === ticket.tipoServicio)?.label ?? "—",
    },
    { label: "Zona", valor: ZONAS.find((z) => z.value === ticket.zona)?.label ?? "—" },
    {
      label: "Prioridad",
      valor: PRIORIDADES.find((p) => p.value === ticket.prioridad)?.label ?? "—",
    },
    { label: "Bultos", valor: formatNumero(ticket.bultos) },
    { label: "Peso", valor: `${formatNumero(ticket.pesoKg)} kg` },
    { label: "Distancia", valor: `${formatNumero(ticket.distanciaKm)} km` },
    {
      label: "Forma de pago",
      valor: FORMAS_PAGO.find((f) => f.value === ticket.formaPago)?.label ?? "—",
    },
    {
      label: "Cadete",
      valor: cadete
        ? `${cadete.apellido}, ${cadete.nombre}${vehiculo ? ` (${vehiculo.nombre})` : ""}`
        : "Sin asignar",
    },
    { label: "Retorno", valor: ticket.requiereRetorno ? "Sí" : "No" },
  ];

  return (
    <>
      <PageHeader
        titulo={`Envío ${ticket.numero}`}
        descripcion={ticket.descripcion || "Sin descripción de contenido"}
        acciones={
          <>
            <Link href="/tickets">
              <Button variante="fantasma" tamano="sm">
                Volver
              </Button>
            </Link>
            {editable && (
              <>
                <Button
                  variante="secundario"
                  tamano="sm"
                  onClick={() => setAsignando(true)}
                >
                  {cadete ? "Reasignar" : "Asignar cadete"}
                </Button>
                <Button
                  variante="secundario"
                  tamano="sm"
                  icono={<Icon nombre="editar" className="size-3.5" />}
                  onClick={() => setEditando(true)}
                >
                  Editar
                </Button>
              </>
            )}
            {(ticket.estado === "pendiente" || ticket.estado === "cancelado") && (
              <Button
                variante="peligro"
                tamano="sm"
                icono={<Icon nombre="eliminar" className="size-3.5" />}
                onClick={() => setConfirmarBaja(true)}
              >
                Eliminar
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card
            titulo="Estado del envío"
            acciones={<EstadoTicketBadge estado={ticket.estado} />}
          >
            {siguientes.length ? (
              <div className="flex flex-wrap gap-2">
                {siguientes.map((estado) => (
                  <Button
                    key={estado}
                    tamano="sm"
                    variante={estado === "cancelado" ? "peligro" : "primario"}
                    onClick={() => setEstadoDestino(estado)}
                  >
                    {ESTADOS_TICKET.find((e) => e.value === estado)?.label}
                  </Button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                El envío está cerrado, no admite más cambios de estado.
              </p>
            )}

            {ticket.motivoNoEntrega && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                <strong>No entregado:</strong> {ticket.motivoNoEntrega}
              </p>
            )}
            {retornoPendiente(ticket) && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-violet-50 px-3 py-2 text-sm text-violet-800">
                <span>
                  <strong>Retorno pendiente:</strong>{" "}
                  {ticket.estado === "no_entregado"
                    ? "la mercadería tiene que volver al domicilio de retiro."
                    : "algo tiene que volver al domicilio de retiro."}
                </span>
                {(ticket.estado === "entregado" || ticket.estado === "no_entregado") && (
                  <Button
                    variante="secundario"
                    tamano="sm"
                    onClick={() => setConfirmarRetorno(true)}
                  >
                    Marcar cumplido
                  </Button>
                )}
              </div>
            )}
            {ticket.retornoConfirmado && (
              <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
                Retorno cumplido el {formatFechaHora(ticket.retornoConfirmado)}.
              </p>
            )}

            {ticket.receptorNombre && (
              <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                Recibió <strong>{ticket.receptorNombre}</strong>
                {ticket.receptorDni ? ` (DNI ${ticket.receptorDni})` : ""} el{" "}
                {formatFechaHora(ticket.fechaEntregaReal)}.
              </p>
            )}
          </Card>

          <Card titulo="Recorrido">
            <div className="grid gap-6 sm:grid-cols-2">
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
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
              {datos.map((dato) => (
                <div key={dato.label}>
                  <dt className="text-xs text-slate-500">{dato.label}</dt>
                  <dd className="text-sm text-slate-800">{dato.valor}</dd>
                </div>
              ))}
            </dl>
            {ticket.observaciones && (
              <p className="mt-4 border-t border-slate-100 pt-3 text-sm text-slate-600">
                {ticket.observaciones}
              </p>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card
            titulo="Costos"
            acciones={
              ticket.valorDeclarado > 0 ? (
                <Badge color="azul">Asegurado</Badge>
              ) : undefined
            }
          >
            <CostoResumen costo={ticket.costo} />
          </Card>

          <Card titulo="Seguimiento">
            <TicketTimeline historial={ticket.historial} />
          </Card>
        </div>
      </div>

      {editando && (
        <TicketFormModal ticket={ticket} onCerrar={() => setEditando(false)} />
      )}
      {asignando && (
        <AsignarCadeteModal ticket={ticket} onCerrar={() => setAsignando(false)} />
      )}
      {estadoDestino && (
        <CambiarEstadoModal
          key={estadoDestino}
          ticket={ticket}
          nuevoEstado={estadoDestino}
          onCerrar={() => setEstadoDestino(null)}
        />
      )}
      {confirmarRetorno && (
        <ConfirmarRetornoModal
          ticket={ticket}
          onCerrar={() => setConfirmarRetorno(false)}
        />
      )}
      {confirmarBaja && (
        <ConfirmDialog
          titulo="Eliminar envío"
          mensaje={`Se va a eliminar el envío ${ticket.numero}. Esta acción no se puede deshacer.`}
          onConfirmar={eliminar}
          onCancelar={() => setConfirmarBaja(false)}
        />
      )}
    </>
  );
}
