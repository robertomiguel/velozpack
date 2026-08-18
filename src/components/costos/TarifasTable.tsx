"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import type { Columna } from "@/components/ui/DataTable";
import { Icon } from "@/components/ui/Icon";
import { formatMoneda } from "@/lib/format";
import { TIPOS_SERVICIO, ZONAS } from "@/types";
import type { Tarifa } from "@/types";

interface Props {
  tarifas: Tarifa[];
  onEditar: (tarifa: Tarifa) => void;
  onEliminar: (tarifa: Tarifa) => void;
}

export function TarifasTable({ tarifas, onEditar, onEliminar }: Props) {
  const columnas: Columna<Tarifa>[] = [
    {
      key: "nombre",
      header: "Tarifa",
      render: (tarifa) => (
        <div>
          <p className="font-medium text-slate-800">{tarifa.nombre}</p>
          <p className="text-xs text-slate-500">
            {TIPOS_SERVICIO.find((t) => t.value === tarifa.tipoServicio)?.label} ·{" "}
            {ZONAS.find((z) => z.value === tarifa.zona)?.label}
          </p>
        </div>
      ),
    },
    {
      key: "base",
      header: "Base",
      className: "text-right",
      render: (tarifa) => (
        <span className="tabular-nums text-slate-800">
          {formatMoneda(tarifa.precioBase)}
        </span>
      ),
    },
    {
      key: "km",
      header: "Distancia",
      render: (tarifa) => (
        <span className="text-xs text-slate-600">
          {tarifa.kmIncluidos} km incl. · {formatMoneda(tarifa.precioKmAdicional)}/km
        </span>
      ),
    },
    {
      key: "kg",
      header: "Peso",
      render: (tarifa) => (
        <span className="text-xs text-slate-600">
          {tarifa.kgIncluidos} kg incl. · {formatMoneda(tarifa.precioKgAdicional)}/kg
        </span>
      ),
    },
    {
      key: "extras",
      header: "Recargos",
      render: (tarifa) => (
        <span className="text-xs text-slate-600">
          Seguro {tarifa.seguroPorcentaje}% · Retorno{" "}
          {tarifa.recargoRetornoPorcentaje}%
        </span>
      ),
    },
    {
      key: "estado",
      header: "Estado",
      render: (tarifa) => (
        <Badge color={tarifa.activa ? "verde" : "gris"}>
          {tarifa.activa ? "Vigente" : "Inactiva"}
        </Badge>
      ),
    },
    {
      key: "acciones",
      header: "",
      className: "text-right",
      render: (tarifa) => (
        <div className="flex justify-end gap-1">
          <Button
            variante="fantasma"
            tamano="sm"
            aria-label="Editar"
            onClick={() => onEditar(tarifa)}
          >
            <Icon nombre="editar" className="size-4" />
          </Button>
          <Button
            variante="fantasma"
            tamano="sm"
            aria-label="Eliminar"
            className="text-red-500 hover:bg-red-50"
            onClick={() => onEliminar(tarifa)}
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
      filas={tarifas}
      vacio={{
        titulo: "Sin tarifas",
        mensaje: "Sin tarifas cargadas no se pueden cotizar envíos.",
      }}
    />
  );
}
