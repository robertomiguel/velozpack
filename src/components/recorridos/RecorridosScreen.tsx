"use client";

import { useMemo, useState } from "react";
import { ApiError, recorridosApi } from "@/api";
import { MapaRuta } from "@/components/mapa/MapaRuta";
import type { PuntoMapa } from "@/components/mapa/MapaRuta";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { StatCard } from "@/components/ui/StatCard";
import {
  formatDuracion,
  formatHora,
  formatKm,
  fromInputDateTime,
  toInputDateTime,
} from "@/lib/format";
import { coordenadaDe } from "@/lib/geo";
import { ticketsSinUbicar } from "@/lib/optimizadorRecorrido";
import { cadetesActivos, enviosAbiertosDeCadete } from "@/store/selectors";
import { useAppStore } from "@/store/useAppStore";
import { MODOS_OPTIMIZACION } from "@/types";
import type { ModoOptimizacion, Recorrido } from "@/types";
import { ListaParadas } from "./ListaParadas";

export function RecorridosScreen() {
  const empleados = useAppStore((state) => state.empleados);
  const tickets = useAppStore((state) => state.tickets);
  const notificar = useAppStore((state) => state.notificar);

  const cadetes = useMemo(() => cadetesActivos(empleados), [empleados]);
  const [cadeteId, setCadeteId] = useState(() => cadetes[0]?.id ?? "");
  const [modo, setModo] = useState<ModoOptimizacion>("prioridad");
  const [horaInicio, setHoraInicio] = useState(() => new Date().toISOString());
  const [desdeDomicilio, setDesdeDomicilio] = useState(true);

  const [recorrido, setRecorrido] = useState<Recorrido | null>(null);
  const [optimizando, setOptimizando] = useState(false);
  const [ubicando, setUbicando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cadete = cadetes.find((c) => c.id === cadeteId);
  const propios = useMemo(
    () => enviosAbiertosDeCadete(tickets, cadeteId),
    [tickets, cadeteId],
  );
  const sinUbicar = useMemo(() => ticketsSinUbicar(propios), [propios]);

  const elegirCadete = (id: string) => {
    setCadeteId(id);
    setRecorrido(null);
    setError(null);
  };

  const optimizar = async () => {
    setOptimizando(true);
    setError(null);
    try {
      const armado = await recorridosApi.armar(cadeteId, {
        modo,
        horaInicio,
        desdeDomicilio,
      });
      setRecorrido(armado);
      if (armado.motor === "estimado") {
        notificar(
          "El servicio de ruteo no respondió: las distancias son estimadas.",
          "info",
        );
      }
    } catch (problema) {
      setRecorrido(null);
      setError(
        problema instanceof ApiError
          ? problema.message
          : "No se pudo armar el recorrido.",
      );
    } finally {
      setOptimizando(false);
    }
  };

  const ubicarDirecciones = async () => {
    setUbicando(true);
    try {
      const { resueltos, pendientes } = await recorridosApi.ubicarEnvios(
        sinUbicar.map((t) => t.id),
      );
      notificar(
        pendientes.length
          ? `${resueltos} envíos ubicados. Sin resolver: ${pendientes.join(", ")}.`
          : `${resueltos} envíos ubicados.`,
        pendientes.length ? "info" : "exito",
      );
    } catch {
      notificar("No se pudieron buscar las direcciones.", "error");
    } finally {
      setUbicando(false);
    }
  };

  // Memorizado: `MapaRuta` redibuja los marcadores cada vez que cambia el arreglo.
  const puntos: PuntoMapa[] = useMemo(
    () =>
      !recorrido
        ? []
        : [
            {
              id: "salida",
              coordenada: recorrido.inicio,
              etiqueta: "S",
              titulo: "Punto de salida",
              tono: "slate",
            },
            ...recorrido.paradas.map((parada) => ({
              id: parada.id,
              coordenada: parada.coordenada,
              etiqueta: String(parada.orden),
              titulo: `${parada.orden}. ${parada.tipo === "retiro" ? "Retiro" : "Entrega"} ${parada.numero}`,
              tono: (parada.demoraMin > 1
                ? "rojo"
                : parada.tipo === "retiro"
                  ? "azul"
                  : "marca") as PuntoMapa["tono"],
            })),
          ],
    [recorrido],
  );

  const demoradas = recorrido?.paradas.filter((p) => p.demoraMin > 1) ?? [];
  const ultima = recorrido?.paradas.at(-1);

  return (
    <>
      <PageHeader
        titulo="Hojas de ruta"
        descripcion="Ordena los retiros y las entregas de un cadete sobre el mapa, respetando las prioridades."
        acciones={
          recorrido ? (
            <Button
              variante="secundario"
              tamano="sm"
              className="no-print"
              onClick={() => window.print()}
            >
              Imprimir
            </Button>
          ) : undefined
        }
      />

      <Card className="no-print mb-4">
        <div className="grid gap-3 lg:grid-cols-[repeat(3,minmax(0,1fr))_auto] lg:items-end">
          <Field label="Cadete" requerido>
            <Select
              opciones={cadetes.map((c) => ({
                value: c.id,
                label: `${c.apellido}, ${c.nombre}`,
              }))}
              placeholder="Elegí un cadete"
              value={cadeteId}
              onChange={(e) => elegirCadete(e.target.value)}
            />
          </Field>
          <Field label="Criterio" ayuda="Con prioridad, las entregas urgentes van primero.">
            <Select
              opciones={MODOS_OPTIMIZACION}
              value={modo}
              onChange={(e) => setModo(e.target.value as ModoOptimizacion)}
            />
          </Field>
          <Field label="Salida">
            <Input
              type="datetime-local"
              value={toInputDateTime(horaInicio)}
              onChange={(e) =>
                setHoraInicio(fromInputDateTime(e.target.value) || horaInicio)
              }
            />
          </Field>
          <Button
            onClick={optimizar}
            cargando={optimizando}
            disabled={!cadeteId || !propios.length}
            icono={<Icon nombre="mapa" className="size-4" />}
          >
            Armar recorrido
          </Button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <Checkbox
            label="Salir desde el domicilio del cadete"
            descripcion={
              cadete && coordenadaDe(cadete.direccion)
                ? `${cadete.direccion.calle} ${cadete.direccion.numero}, ${cadete.direccion.localidad}`
                : "El domicilio del cadete no está ubicado: se arranca en la primera parada."
            }
            checked={desdeDomicilio}
            onChange={(e) => setDesdeDomicilio(e.target.checked)}
          />
          <p className="text-xs text-slate-500">
            {propios.length} envíos en curso
            {sinUbicar.length ? ` · ${sinUbicar.length} sin ubicar` : ""}
          </p>
        </div>
      </Card>

      {error && (
        <p className="no-print mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-inset ring-red-200">
          {error}
        </p>
      )}

      {sinUbicar.length > 0 && (
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-amber-50 px-4 py-3 ring-1 ring-inset ring-amber-200">
          <p className="text-sm text-amber-800">
            {sinUbicar.length} envíos no tienen coordenadas y quedan fuera del
            recorrido: {sinUbicar.map((t) => t.numero).join(", ")}.
          </p>
          <Button
            variante="secundario"
            tamano="sm"
            cargando={ubicando}
            onClick={ubicarDirecciones}
          >
            Ubicar direcciones
          </Button>
        </div>
      )}

      {recorrido ? (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              etiqueta="Paradas"
              valor={String(recorrido.paradas.length)}
              detalle={`${recorrido.paradas.filter((p) => p.tipo === "retiro").length} retiros · ${recorrido.paradas.filter((p) => p.tipo === "entrega").length} entregas`}
              icono={<Icon nombre="mapa" />}
              acento="marca"
            />
            <StatCard
              etiqueta="Distancia"
              valor={formatKm(recorrido.distanciaKm)}
              detalle={
                recorrido.motor === "osrm"
                  ? "Recorrido real por calle"
                  : "Estimada: el ruteo no respondió"
              }
              icono={<Icon nombre="vehiculos" />}
              acento="azul"
            />
            <StatCard
              etiqueta="Tiempo"
              valor={formatDuracion(recorrido.duracionMin)}
              detalle={`Sale ${formatHora(recorrido.horaInicio)} · vuelve ~${formatHora(ultima?.llegadaEstimada)}`}
              icono={<Icon nombre="reloj" />}
              acento="verde"
            />
            <StatCard
              etiqueta="Fuera de horario"
              valor={String(demoradas.length)}
              detalle={
                demoradas.length
                  ? demoradas.map((p) => p.numero).join(", ")
                  : "Todo el recorrido llega en hora"
              }
              icono={<Icon nombre="alerta" />}
              acento={demoradas.length ? "rojo" : "slate"}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
            <MapaRuta
              puntos={puntos}
              geometria={recorrido.geometria}
              className="no-print h-[560px] ring-1 ring-slate-200"
            />
            <Card
              titulo={`Hoja de ruta · ${cadete?.apellido}, ${cadete?.nombre}`}
              descripcion={`Salida ${formatHora(recorrido.horaInicio)} · ${MODOS_OPTIMIZACION.find((m) => m.value === modo)?.label}`}
              sinPadding
            >
              <ListaParadas paradas={recorrido.paradas} />
            </Card>
          </div>
        </>
      ) : (
        <Card>
          <EmptyState
            titulo="Sin recorrido armado"
            mensaje={
              propios.length
                ? "Elegí el criterio y armá el recorrido: se ordenan los retiros y las entregas por calle."
                : "El cadete no tiene envíos en curso."
            }
          />
        </Card>
      )}
    </>
  );
}
