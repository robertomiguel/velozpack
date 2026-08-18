"use client";

import { useState } from "react";
import { ApiError, tarifasApi } from "@/api";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { useAppStore } from "@/store/useAppStore";
import { TIPOS_SERVICIO, ZONAS } from "@/types";
import type { Tarifa, TarifaInput } from "@/types";

interface Props {
  tarifa?: Tarifa;
  onCerrar: () => void;
}

function inicial(tarifa?: Tarifa): TarifaInput {
  if (tarifa) {
    const { id, ...resto } = tarifa;
    void id;
    return resto;
  }
  return {
    nombre: "",
    tipoServicio: "normal",
    zona: "caba",
    precioBase: 6000,
    kmIncluidos: 5,
    precioKmAdicional: 450,
    kgIncluidos: 5,
    precioKgAdicional: 300,
    seguroPorcentaje: 1,
    recargoRetornoPorcentaje: 50,
    activa: true,
  };
}

export function TarifaFormModal({ tarifa, onCerrar }: Props) {
  const notificar = useAppStore((state) => state.notificar);
  const [datos, setDatos] = useState<TarifaInput>(() => inicial(tarifa));
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);


  const set = <K extends keyof TarifaInput>(campo: K, valor: TarifaInput[K]) =>
    setDatos((actual) => ({ ...actual, [campo]: valor }));

  const guardar = async () => {
    setGuardando(true);
    setError(null);
    try {
      if (!datos.nombre.trim()) throw new ApiError("Poné un nombre a la tarifa.");
      if (tarifa) {
        await tarifasApi.actualizar(tarifa.id, datos);
        notificar("Tarifa actualizada.");
      } else {
        await tarifasApi.crear(datos);
        notificar("Tarifa creada.");
      }
      onCerrar();
    } catch (problema) {
      setError(
        problema instanceof ApiError ? problema.message : "No se pudo guardar.",
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      titulo={tarifa ? "Editar tarifa" : "Nueva tarifa"}
      descripcion="Se aplica automáticamente según el servicio y la zona del envío."
      ancho="md"
      onCerrar={onCerrar}
      pie={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={guardar} cargando={guardando}>
            Guardar
          </Button>
        </>
      }
    >
      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-inset ring-red-200">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label="Nombre" requerido className="col-span-2 sm:col-span-4">
          <Input
            value={datos.nombre}
            onChange={(e) => set("nombre", e.target.value)}
            placeholder="Express CABA"
          />
        </Field>
        <Field label="Servicio" className="col-span-2">
          <Select
            opciones={TIPOS_SERVICIO}
            value={datos.tipoServicio}
            onChange={(e) =>
              set("tipoServicio", e.target.value as TarifaInput["tipoServicio"])
            }
          />
        </Field>
        <Field label="Zona" className="col-span-2">
          <Select
            opciones={ZONAS}
            value={datos.zona}
            onChange={(e) => set("zona", e.target.value as TarifaInput["zona"])}
          />
        </Field>

        <Field label="Precio base" requerido className="col-span-2">
          <Input
            type="number"
            min={0}
            step="100"
            value={datos.precioBase}
            onChange={(e) => set("precioBase", Number(e.target.value))}
          />
        </Field>
        <Field label="Km incluidos">
          <Input
            type="number"
            min={0}
            value={datos.kmIncluidos}
            onChange={(e) => set("kmIncluidos", Number(e.target.value))}
          />
        </Field>
        <Field label="Precio km adicional">
          <Input
            type="number"
            min={0}
            step="10"
            value={datos.precioKmAdicional}
            onChange={(e) => set("precioKmAdicional", Number(e.target.value))}
          />
        </Field>
        <Field label="Kg incluidos">
          <Input
            type="number"
            min={0}
            value={datos.kgIncluidos}
            onChange={(e) => set("kgIncluidos", Number(e.target.value))}
          />
        </Field>
        <Field label="Precio kg adicional">
          <Input
            type="number"
            min={0}
            step="10"
            value={datos.precioKgAdicional}
            onChange={(e) => set("precioKgAdicional", Number(e.target.value))}
          />
        </Field>
        <Field label="Seguro (% valor declarado)">
          <Input
            type="number"
            min={0}
            step="0.5"
            value={datos.seguroPorcentaje}
            onChange={(e) => set("seguroPorcentaje", Number(e.target.value))}
          />
        </Field>
        <Field label="Recargo retorno (%)">
          <Input
            type="number"
            min={0}
            step="5"
            value={datos.recargoRetornoPorcentaje}
            onChange={(e) =>
              set("recargoRetornoPorcentaje", Number(e.target.value))
            }
          />
        </Field>

        <div className="col-span-2 sm:col-span-4">
          <Checkbox
            label="Tarifa vigente"
            descripcion="Solo puede haber una tarifa activa por servicio y zona."
            checked={datos.activa}
            onChange={(e) => set("activa", e.target.checked)}
          />
        </div>
      </div>
    </Modal>
  );
}
