"use client";

import { useMemo } from "react";
import { BotonSalir } from "@/components/auth/BotonSalir";
import { UbicacionResumen } from "@/components/tickets/UbicacionResumen";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatFecha, formatMoneda } from "@/lib/format";
import { liquidacionesPorCadete } from "@/store/selectors";
import { useAppStore } from "@/store/useAppStore";

export function CadetePerfil() {
  const sesion = useAppStore((state) => state.sesion);
  const empleados = useAppStore((state) => state.empleados);
  const tiposVehiculo = useAppStore((state) => state.tiposVehiculo);
  const tickets = useAppStore((state) => state.tickets);
  const usuarios = useAppStore((state) => state.usuarios);

  const empleado = empleados.find((e) => e.id === sesion?.empleadoId);
  const vehiculo = tiposVehiculo.find((v) => v.id === empleado?.tipoVehiculoId);
  const usuario = usuarios.find((u) => u.id === sesion?.usuarioId);

  const liquidacion = useMemo(
    () =>
      liquidacionesPorCadete(tickets, empleados, "mes_actual").find(
        (l) => l.cadeteId === sesion?.empleadoId,
      ),
    [tickets, empleados, sesion?.empleadoId],
  );

  if (!empleado) {
    return (
      <Card>
        <EmptyState titulo="No encontramos tu legajo" />
      </Card>
    );
  }

  const vencimientos = [
    { label: "Licencia", fecha: empleado.licenciaVencimiento },
    { label: "Seguro", fecha: empleado.seguroVencimiento },
  ].filter((v) => v.fecha);

  const vencido = (fecha?: string) => !!fecha && new Date(fecha) < new Date();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          {empleado.nombre} {empleado.apellido}
        </h1>
        <p className="text-sm text-slate-500">
          Legajo {empleado.legajo} · ingresaste como{" "}
          <code className="font-mono">{usuario?.usuario}</code>
        </p>
      </div>

      <Card titulo="Mi mes" descripcion="Comisiones del mes en curso">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Envíos</dt>
            <dd className="tabular-nums text-slate-800">{liquidacion?.envios ?? 0}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Entregados</dt>
            <dd className="tabular-nums text-slate-800">
              {liquidacion?.entregados ?? 0}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-slate-100 pt-2">
            <dt className="font-medium text-slate-700">Comisión</dt>
            <dd className="font-semibold tabular-nums text-emerald-600">
              {formatMoneda(liquidacion?.comision ?? 0)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Efectivo a rendir</dt>
            <dd className="tabular-nums text-slate-800">
              {formatMoneda(liquidacion?.aRendir ?? 0)}
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-slate-400">
          Comisión del {empleado.comisionPorcentaje}% sobre el neto de cada envío.
        </p>
      </Card>

      <Card
        titulo="Mi vehículo"
        acciones={vehiculo ? <Badge color="azul">{vehiculo.nombre}</Badge> : undefined}
      >
        {vehiculo ? (
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
            <div>
              <dt className="text-xs text-slate-500">Patente</dt>
              <dd className="text-sm text-slate-800">{empleado.patente ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Capacidad</dt>
              <dd className="text-sm text-slate-800">{vehiculo.capacidadKg} kg</dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-slate-500">No tenés vehículo asignado.</p>
        )}

        {vencimientos.length > 0 && (
          <dl className="mt-3 space-y-2 border-t border-slate-100 pt-3">
            {vencimientos.map((v) => (
              <div key={v.label} className="flex justify-between gap-4 text-sm">
                <dt className="text-slate-500">{v.label} vence</dt>
                <dd
                  className={
                    vencido(v.fecha) ? "font-medium text-red-600" : "text-slate-800"
                  }
                >
                  {formatFecha(v.fecha)}
                  {vencido(v.fecha) ? " · vencida" : ""}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </Card>

      <Card titulo="Mis datos">
        <dl className="space-y-3">
          <div>
            <dt className="text-xs text-slate-500">Teléfono</dt>
            <dd className="text-sm text-slate-800">{empleado.telefono}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Correo</dt>
            <dd className="break-words text-sm text-slate-800">{empleado.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Emergencia</dt>
            <dd className="text-sm text-slate-800">
              {empleado.contactoEmergencia} · {empleado.telefonoEmergencia}
            </dd>
          </div>
        </dl>
      </Card>

      <Card titulo="Mi domicilio">
        <UbicacionResumen titulo="Dirección" ubicacion={empleado.direccion} />
      </Card>

      <p className="text-xs text-slate-500">
        Si algo de esto está mal, avisale a la oficina: lo corrige administración.
      </p>

      <BotonSalir className="min-h-11 w-full rounded-lg bg-white text-sm font-medium text-red-600 shadow-sm ring-1 ring-inset ring-red-200 active:bg-red-50">
        Cerrar sesión
      </BotonSalir>
    </div>
  );
}
