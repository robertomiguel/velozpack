"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import type { Columna } from "@/components/ui/DataTable";
import { Icon } from "@/components/ui/Icon";
import { formatMoneda, formatNumero } from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";
import { CATEGORIAS_VEHICULO } from "@/types";
import type { TipoVehiculo } from "@/types";

interface Props {
  tipos: TipoVehiculo[];
  onEditar: (tipo: TipoVehiculo) => void;
  onEliminar: (tipo: TipoVehiculo) => void;
}

export function TiposVehiculoTable({ tipos, onEditar, onEliminar }: Props) {
  const empleados = useAppStore((state) => state.empleados);

  const columnas: Columna<TipoVehiculo>[] = [
    {
      key: "nombre",
      header: "Tipo",
      render: (tipo) => (
        <div>
          <p className="font-medium text-slate-800">{tipo.nombre}</p>
          <p className="text-xs text-slate-500">
            {CATEGORIAS_VEHICULO.find((c) => c.value === tipo.categoria)?.label}
          </p>
        </div>
      ),
    },
    {
      key: "capacidad",
      header: "Capacidad",
      render: (tipo) => (
        <span className="text-slate-700">
          {formatNumero(tipo.capacidadKg)} kg · {formatNumero(tipo.capacidadM3)} m³
        </span>
      ),
    },
    {
      key: "costo",
      header: "Costo / km",
      className: "text-right",
      render: (tipo) => (
        <span className="tabular-nums text-slate-700">
          {formatMoneda(tipo.costoPorKm)}
        </span>
      ),
    },
    {
      key: "requisitos",
      header: "Requisitos",
      render: (tipo) => (
        <div className="flex flex-wrap gap-1">
          {tipo.requiereLicencia && <Badge color="azul">Licencia</Badge>}
          {tipo.requierePatente && <Badge color="violeta">Patente</Badge>}
          {!tipo.requiereLicencia && !tipo.requierePatente && (
            <span className="text-xs text-slate-400">—</span>
          )}
        </div>
      ),
    },
    {
      key: "asignados",
      header: "Empleados",
      className: "text-right",
      render: (tipo) => (
        <span className="tabular-nums text-slate-600">
          {empleados.filter((e) => e.tipoVehiculoId === tipo.id).length}
        </span>
      ),
    },
    {
      key: "estado",
      header: "Estado",
      render: (tipo) => (
        <Badge color={tipo.activo ? "verde" : "gris"}>
          {tipo.activo ? "Disponible" : "Fuera de servicio"}
        </Badge>
      ),
    },
    {
      key: "acciones",
      header: "",
      className: "text-right",
      render: (tipo) => (
        <div className="flex justify-end gap-1">
          <Button
            variante="fantasma"
            tamano="sm"
            aria-label="Editar"
            onClick={() => onEditar(tipo)}
          >
            <Icon nombre="editar" className="size-4" />
          </Button>
          <Button
            variante="fantasma"
            tamano="sm"
            aria-label="Eliminar"
            className="text-red-500 hover:bg-red-50"
            onClick={() => onEliminar(tipo)}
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
      filas={tipos}
      vacio={{ titulo: "Sin tipos de vehículo cargados" }}
    />
  );
}
