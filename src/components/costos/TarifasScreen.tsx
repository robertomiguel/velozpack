"use client";

import { useMemo, useState } from "react";
import { ApiError, tarifasApi } from "@/api";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { StatCard } from "@/components/ui/StatCard";
import { formatMoneda } from "@/lib/format";
import { resumenOperativo } from "@/store/selectors";
import { useAppStore } from "@/store/useAppStore";
import { TIPOS_SERVICIO, ZONAS } from "@/types";
import type { Tarifa } from "@/types";
import { TarifaFormModal } from "./TarifaFormModal";
import { TarifasTable } from "./TarifasTable";

export function TarifasScreen() {
  const tarifas = useAppStore((state) => state.tarifas);
  const tickets = useAppStore((state) => state.tickets);
  const notificar = useAppStore((state) => state.notificar);

  const [enEdicion, setEnEdicion] = useState<Tarifa | undefined>();
  const [formAbierto, setFormAbierto] = useState(false);
  const [aEliminar, setAEliminar] = useState<Tarifa | undefined>();

  const resumen = useMemo(() => resumenOperativo(tickets), [tickets]);

  // Combinaciones servicio + zona sin tarifa vigente: no se pueden cotizar.
  const faltantes = useMemo(() => {
    const cubiertas = new Set(
      tarifas.filter((t) => t.activa).map((t) => `${t.tipoServicio}|${t.zona}`),
    );
    return TIPOS_SERVICIO.flatMap((servicio) =>
      ZONAS.filter((zona) => !cubiertas.has(`${servicio.value}|${zona.value}`)).map(
        (zona) => `${servicio.label} · ${zona.label}`,
      ),
    );
  }, [tarifas]);

  const eliminar = async () => {
    if (!aEliminar) return;
    try {
      await tarifasApi.eliminar(aEliminar.id);
      notificar("Tarifa eliminada.", "info");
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
        titulo="Tarifario"
        descripcion="Precios por tipo de servicio y zona. Se aplican al cotizar cada envío."
        acciones={
          <Button
            icono={<Icon nombre="mas" />}
            tamano="sm"
            onClick={() => {
              setEnEdicion(undefined);
              setFormAbierto(true);
            }}
          >
            Nueva tarifa
          </Button>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <StatCard
          etiqueta="Tarifas vigentes"
          valor={String(tarifas.filter((t) => t.activa).length)}
          detalle={`${faltantes.length} combinaciones sin cubrir`}
          acento="marca"
          icono={<Icon nombre="costos" />}
        />
        <StatCard
          etiqueta="Ticket promedio"
          valor={formatMoneda(resumen.ticketPromedio)}
          detalle="Sobre envíos no cancelados"
          acento="azul"
          icono={<Icon nombre="dinero" />}
        />
        <StatCard
          etiqueta="Margen acumulado"
          valor={formatMoneda(resumen.margen)}
          detalle={`Comisiones ${formatMoneda(resumen.comisiones)}`}
          acento="verde"
          icono={<Icon nombre="check" />}
        />
      </div>

      <Card sinPadding>
        <TarifasTable
          tarifas={tarifas}
          onEditar={(tarifa) => {
            setEnEdicion(tarifa);
            setFormAbierto(true);
          }}
          onEliminar={setAEliminar}
        />
      </Card>

      {faltantes.length > 0 && (
        <Card
          titulo="Sin tarifa vigente"
          descripcion="Estos envíos no se pueden cotizar hasta cargar la tarifa"
          className="mt-4"
        >
          <div className="flex flex-wrap gap-1.5">
            {faltantes.map((faltante) => (
              <span
                key={faltante}
                className="rounded-full bg-amber-50 px-2.5 py-1 text-xs text-amber-700 ring-1 ring-inset ring-amber-200"
              >
                {faltante}
              </span>
            ))}
          </div>
        </Card>
      )}

      {formAbierto && (
        <TarifaFormModal
          key={enEdicion?.id ?? "nueva"}
          tarifa={enEdicion}
          onCerrar={() => setFormAbierto(false)}
        />
      )}

      {aEliminar && (
        <ConfirmDialog
          titulo="Eliminar tarifa"
          mensaje={`Se va a eliminar "${aEliminar.nombre}". Los envíos ya cotizados mantienen su precio.`}
          onConfirmar={eliminar}
          onCancelar={() => setAEliminar(undefined)}
        />
      )}
    </>
  );
}
