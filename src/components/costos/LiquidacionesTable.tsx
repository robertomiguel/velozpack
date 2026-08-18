"use client";

import { DataTable } from "@/components/ui/DataTable";
import type { Columna } from "@/components/ui/DataTable";
import { formatMoneda } from "@/lib/format";
import type { LiquidacionCadete } from "@/types";

interface Fila extends LiquidacionCadete {
  id: string;
}

export function LiquidacionesTable({
  liquidaciones,
}: {
  liquidaciones: LiquidacionCadete[];
}) {
  const filas: Fila[] = liquidaciones.map((liquidacion) => ({
    ...liquidacion,
    id: liquidacion.cadeteId,
  }));

  const columnas: Columna<Fila>[] = [
    {
      key: "cadete",
      header: "Cadete",
      render: (fila) => <span className="font-medium text-slate-800">{fila.cadete}</span>,
    },
    {
      key: "envios",
      header: "Envíos",
      className: "text-right",
      render: (fila) => <span className="tabular-nums">{fila.envios}</span>,
    },
    {
      key: "entregados",
      header: "Entregados",
      className: "text-right",
      render: (fila) => <span className="tabular-nums">{fila.entregados}</span>,
    },
    {
      key: "facturado",
      header: "Facturado",
      className: "text-right",
      render: (fila) => (
        <span className="tabular-nums text-slate-700">
          {formatMoneda(fila.facturado)}
        </span>
      ),
    },
    {
      key: "aRendir",
      header: "Efectivo a rendir",
      className: "text-right",
      render: (fila) => (
        <span className="tabular-nums text-amber-700">
          {formatMoneda(fila.aRendir)}
        </span>
      ),
    },
    {
      key: "comision",
      header: "Comisión a pagar",
      className: "text-right",
      render: (fila) => (
        <span className="font-semibold tabular-nums text-emerald-700">
          {formatMoneda(fila.comision)}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columnas={columnas}
      filas={filas}
      vacio={{
        titulo: "Sin liquidaciones",
        mensaje: "No hay envíos de cadetes en el período seleccionado.",
      }}
    />
  );
}
