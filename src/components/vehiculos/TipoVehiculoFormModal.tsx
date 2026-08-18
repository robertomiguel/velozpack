"use client";

import { useState } from "react";
import { ApiError, vehiculosApi } from "@/api";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { useAppStore } from "@/store/useAppStore";
import { CATEGORIAS_VEHICULO } from "@/types";
import type { TipoVehiculo, TipoVehiculoInput } from "@/types";

interface Props {
  tipo?: TipoVehiculo;
  onCerrar: () => void;
}

function inicial(tipo?: TipoVehiculo): TipoVehiculoInput {
  if (tipo) {
    const { id, ...resto } = tipo;
    void id;
    return resto;
  }
  return {
    nombre: "",
    categoria: "moto",
    capacidadKg: 20,
    capacidadM3: 0.1,
    costoPorKm: 150,
    requiereLicencia: true,
    requierePatente: true,
    activo: true,
    descripcion: "",
  };
}

export function TipoVehiculoFormModal({ tipo, onCerrar }: Props) {
  const notificar = useAppStore((state) => state.notificar);
  const [datos, setDatos] = useState<TipoVehiculoInput>(() => inicial(tipo));
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);


  const set = <K extends keyof TipoVehiculoInput>(
    campo: K,
    valor: TipoVehiculoInput[K],
  ) => setDatos((actual) => ({ ...actual, [campo]: valor }));

  const guardar = async () => {
    setGuardando(true);
    setError(null);
    try {
      if (!datos.nombre.trim()) throw new ApiError("Poné un nombre al vehículo.");
      if (tipo) {
        await vehiculosApi.actualizar(tipo.id, datos);
        notificar("Tipo de vehículo actualizado.");
      } else {
        await vehiculosApi.crear(datos);
        notificar("Tipo de vehículo creado.");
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
      titulo={tipo ? "Editar tipo de vehículo" : "Nuevo tipo de vehículo"}
      descripcion="Capacidad y costo por kilómetro de la flota."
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
        <Field label="Nombre" requerido className="col-span-2">
          <Input
            value={datos.nombre}
            onChange={(e) => set("nombre", e.target.value)}
            placeholder="Moto 150cc"
          />
        </Field>
        <Field label="Categoría" className="col-span-2">
          <Select
            opciones={CATEGORIAS_VEHICULO}
            value={datos.categoria}
            onChange={(e) =>
              set("categoria", e.target.value as TipoVehiculoInput["categoria"])
            }
          />
        </Field>
        <Field label="Capacidad (kg)" requerido>
          <Input
            type="number"
            min={0}
            value={datos.capacidadKg}
            onChange={(e) => set("capacidadKg", Number(e.target.value))}
          />
        </Field>
        <Field label="Volumen (m³)">
          <Input
            type="number"
            min={0}
            step="0.01"
            value={datos.capacidadM3}
            onChange={(e) => set("capacidadM3", Number(e.target.value))}
          />
        </Field>
        <Field
          label="Costo por km"
          className="col-span-2"
          ayuda="Combustible + mantenimiento estimado."
        >
          <Input
            type="number"
            min={0}
            step="10"
            value={datos.costoPorKm}
            onChange={(e) => set("costoPorKm", Number(e.target.value))}
          />
        </Field>

        <div className="col-span-2 space-y-2 sm:col-span-4">
          <Checkbox
            label="Requiere licencia de conducir"
            checked={datos.requiereLicencia}
            onChange={(e) => set("requiereLicencia", e.target.checked)}
          />
          <Checkbox
            label="Requiere patente"
            checked={datos.requierePatente}
            onChange={(e) => set("requierePatente", e.target.checked)}
          />
          <Checkbox
            label="Disponible para asignar"
            checked={datos.activo}
            onChange={(e) => set("activo", e.target.checked)}
          />
        </div>

        <Field label="Descripción" className="col-span-2 sm:col-span-4">
          <Textarea
            rows={2}
            value={datos.descripcion ?? ""}
            onChange={(e) => set("descripcion", e.target.value)}
          />
        </Field>
      </div>
    </Modal>
  );
}
