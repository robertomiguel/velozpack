"use client";

import { useMemo, useState } from "react";
import { ApiError, ticketsApi } from "@/api";
import type { BorradorTicket } from "@/api";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { costoDeEnvio } from "@/lib/costoTicket";
import { fromInputDateTime, toInputDateTime } from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";
import {
  FORMAS_PAGO,
  PRIORIDADES,
  TIPOS_SERVICIO,
  UBICACION_VACIA,
  ZONAS,
} from "@/types";
import type { Ticket } from "@/types";
import { CostoResumen } from "./CostoResumen";
import { TramoEnvio } from "./TramoEnvio";
import { UbicacionFieldset } from "./UbicacionFieldset";

interface Props {
  ticket?: Ticket;
  onCerrar: () => void;
}

function borradorInicial(ticket?: Ticket): BorradorTicket {
  if (ticket) {
    return {
      clienteId: ticket.clienteId,
      cadeteId: ticket.cadeteId,
      tipoServicio: ticket.tipoServicio,
      zona: ticket.zona,
      prioridad: ticket.prioridad,
      origen: ticket.origen,
      destino: ticket.destino,
      fechaRetiro: ticket.fechaRetiro,
      fechaEntregaEstimada: ticket.fechaEntregaEstimada,
      bultos: ticket.bultos,
      pesoKg: ticket.pesoKg,
      distanciaKm: ticket.distanciaKm,
      valorDeclarado: ticket.valorDeclarado,
      requiereRetorno: ticket.requiereRetorno,
      descripcion: ticket.descripcion,
      formaPago: ticket.formaPago,
      observaciones: ticket.observaciones,
      totalManual: ticket.costo.manual ? ticket.costo.total : undefined,
    };
  }

  const enUnaHora = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  return {
    clienteId: "",
    tipoServicio: "normal",
    zona: "caba",
    prioridad: "normal",
    origen: { ...UBICACION_VACIA },
    destino: { ...UBICACION_VACIA },
    fechaRetiro: enUnaHora,
    bultos: 1,
    pesoKg: 1,
    distanciaKm: 5,
    valorDeclarado: 0,
    requiereRetorno: false,
    descripcion: "",
    formaPago: "cuenta_corriente",
  };
}

export function TicketFormModal({ ticket, onCerrar }: Props) {
  const clientes = useAppStore((state) => state.clientes);
  const empleados = useAppStore((state) => state.empleados);
  const tarifas = useAppStore((state) => state.tarifas);
  const tiposVehiculo = useAppStore((state) => state.tiposVehiculo);
  const notificar = useAppStore((state) => state.notificar);

  const [borrador, setBorrador] = useState<BorradorTicket>(() =>
    borradorInicial(ticket),
  );
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const set = <K extends keyof BorradorTicket>(
    campo: K,
    valor: BorradorTicket[K],
  ) => setBorrador((actual) => ({ ...actual, [campo]: valor }));

  const costo = useMemo(
    () => costoDeEnvio(borrador, { clientes, empleados, tarifas, tiposVehiculo }),
    [borrador, clientes, empleados, tarifas, tiposVehiculo],
  );

  const opcionesCliente = clientes
    .filter((c) => c.activo)
    .map((c) => ({ value: c.id, label: `${c.codigo} · ${c.razonSocial}` }));

  const opcionesCadete = empleados
    .filter((e) => e.rol === "cadete" && e.estado === "activo")
    .map((e) => {
      const vehiculo = tiposVehiculo.find((v) => v.id === e.tipoVehiculoId);
      return {
        value: e.id,
        label: `${e.apellido}, ${e.nombre}${vehiculo ? ` · ${vehiculo.nombre}` : ""}`,
      };
    });

  const guardar = async () => {
    setGuardando(true);
    setError(null);
    try {
      if (ticket) {
        await ticketsApi.actualizar(ticket.id, borrador);
        notificar(`Envío ${ticket.numero} actualizado.`);
      } else {
        const creado = await ticketsApi.crear(borrador);
        notificar(`Envío ${creado.numero} creado.`);
      }
      onCerrar();
    } catch (problema) {
      setError(
        problema instanceof ApiError
          ? problema.message
          : "No se pudo guardar el envío.",
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      titulo={ticket ? `Editar envío ${ticket.numero}` : "Nuevo envío"}
      descripcion="Cargá el pedido, las ubicaciones y el precio se calcula con el tarifario vigente."
      ancho="xl"
      onCerrar={onCerrar}
      pie={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={guardar} cargando={guardando}>
            {ticket ? "Guardar cambios" : "Crear envío"}
          </Button>
        </>
      }
    >
      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-inset ring-red-200">
          {error}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Cliente" requerido className="col-span-2">
              <Select
                opciones={opcionesCliente}
                placeholder="Seleccioná un cliente"
                value={borrador.clienteId}
                onChange={(e) => set("clienteId", e.target.value)}
              />
            </Field>
            <Field label="Servicio" requerido>
              <Select
                opciones={TIPOS_SERVICIO}
                value={borrador.tipoServicio}
                onChange={(e) =>
                  set("tipoServicio", e.target.value as BorradorTicket["tipoServicio"])
                }
              />
            </Field>
            <Field label="Zona" requerido>
              <Select
                opciones={ZONAS}
                value={borrador.zona}
                onChange={(e) => set("zona", e.target.value as BorradorTicket["zona"])}
              />
            </Field>
          </div>

          <UbicacionFieldset
            titulo="Retiro"
            valor={borrador.origen}
            onCambio={(ubicacion) => set("origen", ubicacion)}
          />
          <UbicacionFieldset
            titulo="Entrega"
            valor={borrador.destino}
            onCambio={(ubicacion) => set("destino", ubicacion)}
          />

          <TramoEnvio
            origen={borrador.origen}
            destino={borrador.destino}
            distanciaKm={borrador.distanciaKm}
            onDistancia={(km) => set("distanciaKm", km)}
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Fecha y hora de retiro" requerido className="col-span-2">
              <Input
                type="datetime-local"
                value={toInputDateTime(borrador.fechaRetiro)}
                onChange={(e) =>
                  set("fechaRetiro", fromInputDateTime(e.target.value))
                }
              />
            </Field>
            <Field label="Entrega estimada" className="col-span-2">
              <Input
                type="datetime-local"
                value={toInputDateTime(borrador.fechaEntregaEstimada)}
                onChange={(e) =>
                  set("fechaEntregaEstimada", fromInputDateTime(e.target.value))
                }
              />
            </Field>

            <Field label="Cadete" className="col-span-2">
              <Select
                opciones={opcionesCadete}
                placeholder="Sin asignar"
                value={borrador.cadeteId ?? ""}
                onChange={(e) => set("cadeteId", e.target.value || undefined)}
              />
            </Field>
            <Field label="Prioridad">
              <Select
                opciones={PRIORIDADES}
                value={borrador.prioridad}
                onChange={(e) =>
                  set("prioridad", e.target.value as BorradorTicket["prioridad"])
                }
              />
            </Field>
            <Field label="Forma de pago">
              <Select
                opciones={FORMAS_PAGO}
                value={borrador.formaPago}
                onChange={(e) =>
                  set("formaPago", e.target.value as BorradorTicket["formaPago"])
                }
              />
            </Field>

            <Field label="Bultos" requerido>
              <Input
                type="number"
                min={1}
                value={borrador.bultos}
                onChange={(e) => set("bultos", Number(e.target.value))}
              />
            </Field>
            <Field label="Peso (kg)">
              <Input
                type="number"
                min={0}
                step="0.1"
                value={borrador.pesoKg}
                onChange={(e) => set("pesoKg", Number(e.target.value))}
              />
            </Field>
            <Field
              label="Distancia (km)"
              requerido
              ayuda="La calcula el mapa o se carga a mano."
            >
              <Input
                type="number"
                min={0}
                step="0.1"
                value={borrador.distanciaKm}
                onChange={(e) => set("distanciaKm", Number(e.target.value))}
              />
            </Field>
            <Field label="Valor declarado">
              <Input
                type="number"
                min={0}
                step="100"
                value={borrador.valorDeclarado}
                onChange={(e) => set("valorDeclarado", Number(e.target.value))}
              />
            </Field>

            <Field label="Contenido / descripción" className="col-span-2 sm:col-span-4">
              <Input
                value={borrador.descripcion}
                onChange={(e) => set("descripcion", e.target.value)}
                placeholder="2 cajas de documentación"
              />
            </Field>

            <div className="col-span-2 sm:col-span-4">
              <Checkbox
                label="Requiere retorno al origen"
                descripcion="Aplica el recargo de retorno definido en la tarifa."
                checked={borrador.requiereRetorno}
                onChange={(e) => set("requiereRetorno", e.target.checked)}
              />
            </div>

            <Field label="Observaciones" className="col-span-2 sm:col-span-4">
              <Textarea
                value={borrador.observaciones ?? ""}
                onChange={(e) => set("observaciones", e.target.value)}
                placeholder="Indicaciones para el cadete…"
              />
            </Field>
          </div>
        </div>

        <div className="space-y-3 lg:sticky lg:top-0 lg:self-start">
          <CostoResumen costo={costo} />
          <Field
            label="Total manual"
            ayuda="Dejalo vacío para usar el precio del tarifario."
          >
            <Input
              type="number"
              min={0}
              step="100"
              value={borrador.totalManual ?? ""}
              onChange={(e) =>
                set(
                  "totalManual",
                  e.target.value ? Number(e.target.value) : undefined,
                )
              }
              placeholder="Automático"
            />
          </Field>
        </div>
      </div>
    </Modal>
  );
}
