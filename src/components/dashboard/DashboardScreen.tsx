"use client";

import Link from "next/link";
import { useMemo } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { TicketsTable } from "@/components/tickets/TicketsTable";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { StatCard } from "@/components/ui/StatCard";
import { formatMoneda } from "@/lib/format";
import {
  esMismoDia,
  liquidacionesPorCadete,
  resumenOperativo,
} from "@/store/selectors";
import { useAppStore } from "@/store/useAppStore";
import { EstadoResumen } from "./EstadoResumen";
import { RankingCadetes } from "./RankingCadetes";

export function DashboardScreen() {
  const tickets = useAppStore((state) => state.tickets);
  const empleados = useAppStore((state) => state.empleados);
  const clientes = useAppStore((state) => state.clientes);

  const resumen = useMemo(() => resumenOperativo(tickets), [tickets]);
  const liquidaciones = useMemo(
    () => liquidacionesPorCadete(tickets, empleados, "mes_actual"),
    [tickets, empleados],
  );

  const deHoy = tickets.filter((t) => esMismoDia(t.fechaRetiro));
  const sinAsignar = tickets.filter((t) => t.estado === "pendiente");
  const aConfirmar = tickets.filter((t) => t.estado === "a_confirmar");
  const cadetesActivosCount = empleados.filter(
    (e) => e.rol === "cadete" && e.estado === "activo",
  ).length;

  return (
    <>
      <PageHeader
        titulo="Panel operativo"
        descripcion={`${clientes.filter((c) => c.activo).length} clientes activos · ${cadetesActivosCount} cadetes en calle`}
        acciones={
          <Link href="/tickets">
            <Button variante="secundario" tamano="sm">
              Ver todos los envíos
            </Button>
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          etiqueta="Envíos de hoy"
          valor={String(resumen.enviosHoy)}
          detalle={`${resumen.abiertos} en curso en total`}
          acento="marca"
          icono={<Icon nombre="envios" />}
        />
        <StatCard
          etiqueta="A confirmar"
          valor={String(resumen.aConfirmar)}
          detalle={
            resumen.aConfirmar
              ? "Pedidos del portal esperando"
              : "Sin pedidos pendientes de revisión"
          }
          acento={resumen.aConfirmar ? "marca" : "slate"}
          icono={<Icon nombre="clientes" />}
        />
        <StatCard
          etiqueta="Sin asignar"
          valor={String(resumen.pendientesAsignar)}
          detalle={
            resumen.pendientesAsignar
              ? "Requieren un cadete"
              : "Toda la operación asignada"
          }
          acento={resumen.pendientesAsignar ? "rojo" : "verde"}
          icono={<Icon nombre="alerta" />}
        />
        <StatCard
          etiqueta="Facturado"
          valor={formatMoneda(resumen.facturado)}
          detalle={`Ticket promedio ${formatMoneda(resumen.ticketPromedio)}`}
          acento="azul"
          icono={<Icon nombre="dinero" />}
        />
        <StatCard
          etiqueta="Margen estimado"
          valor={formatMoneda(resumen.margen)}
          detalle={`Comisiones ${formatMoneda(resumen.comisiones)}`}
          acento="verde"
          icono={<Icon nombre="costos" />}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card titulo="Envíos por estado" className="lg:col-span-2">
          <EstadoResumen porEstado={resumen.porEstado} total={resumen.totalEnvios} />
        </Card>

        <Card titulo="Cadetes del mes" descripcion="Facturación generada">
          <RankingCadetes liquidaciones={liquidaciones} />
        </Card>
      </div>

      <div className="mt-4 grid gap-4">
        {aConfirmar.length > 0 && (
          <Card
            titulo="Pedidos a confirmar"
            descripcion="Cargados por clientes desde el portal: revisá zona y precio antes de aprobarlos"
            sinPadding
          >
            <TicketsTable tickets={aConfirmar} />
          </Card>
        )}

        <Card
          titulo="Operación de hoy"
          descripcion="Envíos con retiro programado para hoy"
          sinPadding
        >
          <TicketsTable
            tickets={deHoy}
            vacio={{
              titulo: "No hay envíos para hoy",
              mensaje: "Cuando cargues un envío con retiro de hoy aparece acá.",
            }}
          />
        </Card>

        {sinAsignar.length > 0 && (
          <Card
            titulo="Pendientes de asignación"
            descripcion="Asigná un cadete para que avancen"
            sinPadding
          >
            <TicketsTable tickets={sinAsignar} />
          </Card>
        )}
      </div>
    </>
  );
}
