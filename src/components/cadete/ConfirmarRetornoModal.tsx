"use client";

import { useState } from "react";
import { ApiError, ticketsApi } from "@/api";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { useAppStore } from "@/store/useAppStore";
import type { Ticket } from "@/types";

interface Props {
  ticket: Ticket;
  onCerrar: () => void;
  onConfirmado?: () => void;
}

export function ConfirmarRetornoModal({ ticket, onCerrar, onConfirmado }: Props) {
  const notificar = useAppStore((state) => state.notificar);
  const [nota, setNota] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const confirmar = async () => {
    setGuardando(true);
    setError(null);
    try {
      await ticketsApi.confirmarRetorno(ticket.id, nota || undefined);
      notificar(`${ticket.numero}: retorno cumplido.`);
      onConfirmado?.();
      onCerrar();
    } catch (problema) {
      setError(
        problema instanceof ApiError
          ? problema.message
          : "No se pudo confirmar el retorno.",
      );
      setGuardando(false);
    }
  };

  return (
    <Modal
      titulo="Confirmar retorno"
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

      <p className="mb-3 text-sm text-slate-600">
        {ticket.estado === "no_entregado"
          ? "Confirmá que dejaste la mercadería de vuelta en el domicilio de retiro."
          : "Confirmá que dejaste en el domicilio de retiro lo que tenía que volver."}
      </p>

      <Field label="Quién lo recibió / observaciones">
        <Textarea
          value={nota}
          onChange={(e) => setNota(e.target.value)}
          rows={2}
          placeholder="Recepción, 18:40"
        />
      </Field>
    </Modal>
  );
}
