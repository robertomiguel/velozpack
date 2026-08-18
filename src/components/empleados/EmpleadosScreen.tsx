"use client";

import { useMemo, useState } from "react";
import { ApiError, empleadosApi } from "@/api";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { useAppStore } from "@/store/useAppStore";
import { ESTADOS_EMPLEADO, ROLES_EMPLEADO } from "@/types";
import type { Empleado, EstadoEmpleado, RolEmpleado } from "@/types";
import { EmpleadoFormModal } from "./EmpleadoFormModal";
import { EmpleadosTable } from "./EmpleadosTable";

export function EmpleadosScreen() {
  const empleados = useAppStore((state) => state.empleados);
  const notificar = useAppStore((state) => state.notificar);

  const [texto, setTexto] = useState("");
  const [rol, setRol] = useState<RolEmpleado | "">("");
  const [estado, setEstado] = useState<EstadoEmpleado | "">("");
  const [enEdicion, setEnEdicion] = useState<Empleado | undefined>();
  const [formAbierto, setFormAbierto] = useState(false);
  const [aEliminar, setAEliminar] = useState<Empleado | undefined>();

  const filtrados = useMemo(() => {
    const busqueda = texto.trim().toLowerCase();
    return empleados.filter((empleado) => {
      if (rol && empleado.rol !== rol) return false;
      if (estado && empleado.estado !== estado) return false;
      if (!busqueda) return true;
      return [empleado.nombre, empleado.apellido, empleado.dni, empleado.legajo]
        .join(" ")
        .toLowerCase()
        .includes(busqueda);
    });
  }, [empleados, texto, rol, estado]);

  const abrirNuevo = () => {
    setEnEdicion(undefined);
    setFormAbierto(true);
  };

  const abrirEdicion = (empleado: Empleado) => {
    setEnEdicion(empleado);
    setFormAbierto(true);
  };

  const eliminar = async () => {
    if (!aEliminar) return;
    try {
      await empleadosApi.eliminar(aEliminar.id);
      notificar("Empleado eliminado.", "info");
    } catch (problema) {
      notificar(
        problema instanceof ApiError ? problema.message : "No se pudo eliminar.",
        "error",
      );
    } finally {
      setAEliminar(undefined);
    }
  };

  const cadetes = empleados.filter((e) => e.rol === "cadete").length;

  return (
    <>
      <PageHeader
        titulo="Empleados"
        descripcion={`${empleados.length} empleados · ${cadetes} cadetes`}
        acciones={
          <Button icono={<Icon nombre="mas" />} tamano="sm" onClick={abrirNuevo}>
            Nuevo empleado
          </Button>
        }
      />

      <Card className="mb-4">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <SearchInput
            valor={texto}
            onCambio={setTexto}
            placeholder="Nombre, DNI o legajo…"
            className="lg:col-span-2"
          />
          <Select
            opciones={ROLES_EMPLEADO}
            placeholder="Todos los roles"
            value={rol}
            onChange={(e) => setRol(e.target.value as RolEmpleado | "")}
          />
          <Select
            opciones={ESTADOS_EMPLEADO}
            placeholder="Todos los estados"
            value={estado}
            onChange={(e) => setEstado(e.target.value as EstadoEmpleado | "")}
          />
        </div>
      </Card>

      <Card sinPadding>
        <EmpleadosTable
          empleados={filtrados}
          onEditar={abrirEdicion}
          onEliminar={setAEliminar}
        />
      </Card>

      {formAbierto && (
        <EmpleadoFormModal
          key={enEdicion?.id ?? "nuevo"}
          empleado={enEdicion}
          onCerrar={() => setFormAbierto(false)}
        />
      )}

      {aEliminar && (
        <ConfirmDialog
          titulo="Eliminar empleado"
          mensaje={`Se va a eliminar a ${aEliminar.apellido}, ${aEliminar.nombre}. Esta acción no se puede deshacer.`}
          onConfirmar={eliminar}
          onCancelar={() => setAEliminar(undefined)}
        />
      )}
    </>
  );
}
