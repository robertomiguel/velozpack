"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Select } from "@/components/ui/Select";
import { StatCard } from "@/components/ui/StatCard";
import { formatMoneda } from "@/lib/format";
import { liquidacionesPorCadete } from "@/store/selectors";
import { useAppStore } from "@/store/useAppStore";
import { PERIODOS_LIQUIDACION } from "@/types";
import type { PeriodoLiquidacion } from "@/types";
import { LiquidacionesTable } from "./LiquidacionesTable";

export function LiquidacionesScreen() {
  const tickets = useAppStore((state) => state.tickets);
  const empleados = useAppStore((state) => state.empleados);

  const [periodo, setPeriodo] = useState<PeriodoLiquidacion>("mes_actual");

  const liquidaciones = useMemo(
    () => liquidacionesPorCadete(tickets, empleados, periodo),
    [tickets, empleados, periodo],
  );

  const totales = liquidaciones.reduce(
    (acumulado, fila) => ({
      envios: acumulado.envios + fila.envios,
      facturado: acumulado.facturado + fila.facturado,
      comision: acumulado.comision + fila.comision,
      aRendir: acumulado.aRendir + fila.aRendir,
    }),
    { envios: 0, facturado: 0, comision: 0, aRendir: 0 },
  );

  return (
    <>
      <PageHeader
        titulo="Liquidación de cadetes"
        descripcion="Comisiones a pagar y efectivo cobrado en la calle."
        acciones={
          <>
            <Select
              opciones={PERIODOS_LIQUIDACION}
              value={periodo}
              onChange={(e) => setPeriodo(e.target.value as PeriodoLiquidacion)}
              className="w-44"
            />
            <Button
              variante="secundario"
              tamano="sm"
              onClick={() => window.print()}
              className="no-print"
            >
              Imprimir
            </Button>
          </>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-4">
        <StatCard
          etiqueta="Envíos"
          valor={String(totales.envios)}
          acento="slate"
          icono={<Icon nombre="envios" />}
        />
        <StatCard
          etiqueta="Facturado"
          valor={formatMoneda(totales.facturado)}
          acento="azul"
          icono={<Icon nombre="dinero" />}
        />
        <StatCard
          etiqueta="Efectivo a rendir"
          valor={formatMoneda(totales.aRendir)}
          detalle="Cobrado por los cadetes"
          acento="rojo"
          icono={<Icon nombre="alerta" />}
        />
        <StatCard
          etiqueta="Comisiones a pagar"
          valor={formatMoneda(totales.comision)}
          acento="verde"
          icono={<Icon nombre="check" />}
        />
      </div>

      <Card sinPadding>
        <LiquidacionesTable liquidaciones={liquidaciones} />
      </Card>
    </>
  );
}
