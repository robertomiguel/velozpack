"use client";

import { useState } from "react";
import { ApiError, vehiculosApi } from "@/api";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { useAppStore } from "@/store/useAppStore";
import type { TipoVehiculo } from "@/types";
import { TipoVehiculoFormModal } from "./TipoVehiculoFormModal";
import { TiposVehiculoTable } from "./TiposVehiculoTable";

export function VehiculosScreen() {
  const tiposVehiculo = useAppStore((state) => state.tiposVehiculo);
  const notificar = useAppStore((state) => state.notificar);

  const [enEdicion, setEnEdicion] = useState<TipoVehiculo | undefined>();
  const [formAbierto, setFormAbierto] = useState(false);
  const [aEliminar, setAEliminar] = useState<TipoVehiculo | undefined>();

  const eliminar = async () => {
    if (!aEliminar) return;
    try {
      await vehiculosApi.eliminar(aEliminar.id);
      notificar("Tipo de vehículo eliminado.", "info");
    } catch (problema) {
      notificar(
        problema instanceof ApiError ? problema.message : "No se pudo eliminar.",
        "error",
      );
    } finally {
      setAEliminar(undefined);
    }
  };

  return (
    <>
      <PageHeader
        titulo="Tipos de vehículo"
        descripcion="Capacidad y costo por kilómetro de cada tipo de unidad de la flota."
        acciones={
          <Button
            icono={<Icon nombre="mas" />}
            tamano="sm"
            onClick={() => {
              setEnEdicion(undefined);
              setFormAbierto(true);
            }}
          >
            Nuevo tipo
          </Button>
        }
      />

      <Card sinPadding>
        <TiposVehiculoTable
          tipos={tiposVehiculo}
          onEditar={(tipo) => {
            setEnEdicion(tipo);
            setFormAbierto(true);
          }}
          onEliminar={setAEliminar}
        />
      </Card>

      <p className="mt-3 text-xs text-slate-500">
        El costo por km alimenta el margen estimado de cada envío y la capacidad se
        valida al asignar un cadete.
      </p>

      {formAbierto && (
        <TipoVehiculoFormModal
          key={enEdicion?.id ?? "nuevo"}
          tipo={enEdicion}
          onCerrar={() => setFormAbierto(false)}
        />
      )}

      {aEliminar && (
        <ConfirmDialog
          titulo="Eliminar tipo de vehículo"
          mensaje={`Se va a eliminar "${aEliminar.nombre}".`}
          onConfirmar={eliminar}
          onCancelar={() => setAEliminar(undefined)}
        />
      )}
    </>
  );
}
