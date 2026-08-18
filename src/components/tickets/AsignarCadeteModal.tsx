"use client";

import { useState } from "react";
import { ApiError, ticketsApi } from "@/api";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { formatNumero } from "@/lib/format";
import { cadetesActivos } from "@/store/selectors";
import { useAppStore } from "@/store/useAppStore";
import type { Ticket } from "@/types";

interface Props {
  ticket: Ticket;
  onCerrar: () => void;
}

export function AsignarCadeteModal({ ticket, onCerrar }: Props) {
  const empleados = useAppStore((state) => state.empleados);
  const tiposVehiculo = useAppStore((state) => state.tiposVehiculo);
  const tickets = useAppStore((state) => state.tickets);
  const notificar = useAppStore((state) => state.notificar);

  const [cadeteId, setCadeteId] = useState(ticket.cadeteId ?? "");
  const [nota, setNota] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);


  const disponibles = cadetesActivos(empleados);

  const opciones = disponibles.map((cadete) => {
    const vehiculo = tiposVehiculo.find((v) => v.id === cadete.tipoVehiculoId);
    const enCurso = tickets.filter(
      (t) =>
        t.cadeteId === cadete.id &&
        ["asignado", "retirado", "en_transito"].includes(t.estado),
    ).length;
    return {
      value: cadete.id,
      label: `${cadete.apellido}, ${cadete.nombre} · ${vehiculo?.nombre ?? "sin vehículo"} · ${enCurso} en curso`,
    };
  });

  const cadeteElegido = disponibles.find((c) => c.id === cadeteId);
  const vehiculoElegido = tiposVehiculo.find(
    (v) => v.id === cadeteElegido?.tipoVehiculoId,
  );

  const asignar = async () => {
    if (!cadeteId) {
      setError("Elegí un cadete.");
      return;
    }
    setGuardando(true);
    setError(null);
    try {
      await ticketsApi.asignarCadete(ticket.id, cadeteId, nota || undefined);
      notificar(`${ticket.numero} asignado.`);
      onCerrar();
    } catch (problema) {
      setError(
        problema instanceof ApiError ? problema.message : "No se pudo asignar.",
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      titulo="Asignar cadete"
      descripcion={`Envío ${ticket.numero} · ${formatNumero(ticket.pesoKg)} kg · ${formatNumero(ticket.distanciaKm)} km`}
      ancho="sm"
      onCerrar={onCerrar}
      pie={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={asignar} cargando={guardando}>
            Asignar
          </Button>
        </>
      }
    >
      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-inset ring-red-200">
          {error}
        </p>
      )}

      <div className="space-y-3">
        <Field label="Cadete" requerido>
          <Select
            opciones={opciones}
            placeholder="Seleccioná un cadete"
            value={cadeteId}
            onChange={(e) => setCadeteId(e.target.value)}
          />
        </Field>

        {vehiculoElegido && (
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 ring-1 ring-inset ring-slate-200">
            {vehiculoElegido.nombre} · capacidad {vehiculoElegido.capacidadKg} kg ·
            comisión {cadeteElegido?.comisionPorcentaje}%
            {ticket.pesoKg > vehiculoElegido.capacidadKg && (
              <span className="mt-1 block font-medium text-red-600">
                El peso del envío supera la capacidad de este vehículo.
              </span>
            )}
          </p>
        )}

        <Field label="Nota" ayuda="Queda registrada en el seguimiento del envío.">
          <Textarea
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            rows={2}
          />
        </Field>
      </div>
    </Modal>
  );
}
