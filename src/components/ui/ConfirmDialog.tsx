"use client";

import { Button } from "./Button";
import { Modal } from "./Modal";

interface Props {
  titulo: string;
  mensaje: string;
  textoConfirmar?: string;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export function ConfirmDialog({
  titulo,
  mensaje,
  textoConfirmar = "Eliminar",
  onConfirmar,
  onCancelar,
}: Props) {
  return (
    <Modal
      titulo={titulo}
      ancho="sm"
      onCerrar={onCancelar}
      pie={
        <>
          <Button variante="secundario" onClick={onCancelar}>
            Cancelar
          </Button>
          <Button variante="peligro" onClick={onConfirmar}>
            {textoConfirmar}
          </Button>
        </>
      }
    >
      <p className="text-sm text-slate-600">{mensaje}</p>
    </Modal>
  );
}
