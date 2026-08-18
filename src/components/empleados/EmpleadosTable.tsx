"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import type { Columna } from "@/components/ui/DataTable";
import { Icon } from "@/components/ui/Icon";
import { formatFecha } from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";
import { ESTADOS_EMPLEADO, ROLES_EMPLEADO } from "@/types";
import type { Empleado, EstadoEmpleado } from "@/types";

const COLOR_ESTADO: Record<EstadoEmpleado, "verde" | "ambar" | "gris"> = {
  activo: "verde",
  licencia: "ambar",
  inactivo: "gris",
};

interface Props {
  empleados: Empleado[];
  onEditar: (empleado: Empleado) => void;
  onEliminar: (empleado: Empleado) => void;
}

export function EmpleadosTable({ empleados, onEditar, onEliminar }: Props) {
  const tiposVehiculo = useAppStore((state) => state.tiposVehiculo);
  const tickets = useAppStore((state) => state.tickets);

  const columnas: Columna<Empleado>[] = [
    {
      key: "empleado",
      header: "Empleado",
      render: (empleado) => (
        <div>
          <p className="font-medium text-slate-800">
            {empleado.apellido}, {empleado.nombre}
          </p>
          <p className="text-xs text-slate-500">
            Legajo {empleado.legajo} · DNI {empleado.dni}
          </p>
        </div>
      ),
    },
    {
      key: "contacto",
      header: "Contacto",
      render: (empleado) => (
        <div className="text-xs text-slate-600">
          <p>{empleado.telefono || "—"}</p>
          <p className="text-slate-400">{empleado.email || "—"}</p>
        </div>
      ),
    },
    {
      key: "rol",
      header: "Rol",
      render: (empleado) => (
        <span className="text-slate-700">
          {ROLES_EMPLEADO.find((r) => r.value === empleado.rol)?.label}
        </span>
      ),
    },
    {
      key: "vehiculo",
      header: "Vehículo",
      render: (empleado) => {
        const vehiculo = tiposVehiculo.find((v) => v.id === empleado.tipoVehiculoId);
        if (!vehiculo) return <span className="text-slate-400">—</span>;
        return (
          <div className="text-xs">
            <p className="text-slate-700">{vehiculo.nombre}</p>
            {empleado.patente && (
              <p className="font-mono text-slate-400">{empleado.patente}</p>
            )}
          </div>
        );
      },
    },
    {
      key: "ingreso",
      header: "Ingreso",
      render: (empleado) => (
        <span className="whitespace-nowrap text-xs text-slate-600">
          {formatFecha(empleado.fechaIngreso)}
        </span>
      ),
    },
    {
      key: "envios",
      header: "Envíos",
      className: "text-right",
      render: (empleado) => (
        <span className="tabular-nums text-slate-600">
          {tickets.filter((t) => t.cadeteId === empleado.id).length}
        </span>
      ),
    },
    {
      key: "estado",
      header: "Estado",
      render: (empleado) => (
        <Badge color={COLOR_ESTADO[empleado.estado]}>
          {ESTADOS_EMPLEADO.find((e) => e.value === empleado.estado)?.label}
        </Badge>
      ),
    },
    {
      key: "acciones",
      header: "",
      className: "text-right",
      render: (empleado) => (
        <div className="flex justify-end gap-1">
          <Button
            variante="fantasma"
            tamano="sm"
            aria-label="Editar"
            onClick={() => onEditar(empleado)}
          >
            <Icon nombre="editar" className="size-4" />
          </Button>
          <Button
            variante="fantasma"
            tamano="sm"
            aria-label="Eliminar"
            className="text-red-500 hover:bg-red-50"
            onClick={() => onEliminar(empleado)}
          >
            <Icon nombre="eliminar" className="size-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columnas={columnas}
      filas={empleados}
      vacio={{
        titulo: "Sin empleados",
        mensaje: "Cargá el primer empleado para empezar a asignar envíos.",
      }}
    />
  );
}
