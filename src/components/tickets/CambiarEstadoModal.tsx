"use client";

import { useState } from "react";
import { ApiError, ticketsApi } from "@/api";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { useAppStore } from "@/store/useAppStore";
import { ESTADOS_TICKET } from "@/types";
import type { EstadoTicket, Ticket } from "@/types";

interface Props {
  ticket: Ticket;
  nuevoEstado: EstadoTicket;
  onCerrar: () => void;
}

export function CambiarEstadoModal({ ticket, nuevoEstado, onCerrar }: Props) {
  const notificar = useAppStore((state) => state.notificar);
  const [nota, setNota] = useState("");
  const [receptorNombre, setReceptorNombre] = useState("");
  const [receptorDni, setReceptorDni] = useState("");
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);


  const label = ESTADOS_TICKET.find((e) => e.value === nuevoEstado)?.label ?? "";

  const confirmar = async () => {
    setGuardando(true);
    setError(null);
    try {
      await ticketsApi.cambiarEstado(ticket.id, nuevoEstado, {
        nota: nota || undefined,
        receptorNombre: receptorNombre || undefined,
        receptorDni: receptorDni || undefined,
        motivoNoEntrega: motivo || undefined,
      });
      notificar(`${ticket.numero}: ${label.toLowerCase()}.`);
      onCerrar();
    } catch (problema) {
      setError(
        problema instanceof ApiError
          ? problema.message
          : "No se pudo actualizar el estado.",
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      titulo={`Marcar como ${label.toLowerCase()}`}
      descripcion={`Envío ${ticket.numero}`}
      ancho="sm"
      onCerrar={onCerrar}
      pie={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={confirmar} cargando={guardando}>
            Confirmar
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
        {nuevoEstado === "entregado" && (
          <>
            <Field label="Recibió" requerido>
              <Input
                value={receptorNombre}
                onChange={(e) => setReceptorNombre(e.target.value)}
                placeholder="Nombre y apellido"
              />
            </Field>
            <Field label="DNI del receptor">
              <Input
                value={receptorDni}
                onChange={(e) => setReceptorDni(e.target.value)}
              />
            </Field>
          </>
        )}

        {nuevoEstado === "no_entregado" && (
          <Field label="Motivo de la no entrega" requerido>
            <Textarea
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Domicilio cerrado, dirección inexistente…"
            />
          </Field>
        )}

        <Field label="Nota interna">
          <Textarea
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            rows={2}
            placeholder="Opcional"
          />
        </Field>
      </div>
    </Modal>
  );
}
