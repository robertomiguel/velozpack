"use client";

import { useEffect, useMemo, useState } from "react";
import { ApiError, recorridosApi } from "@/api";
import { MapaRuta } from "@/components/mapa/MapaRuta";
import type { PuntoMapa } from "@/components/mapa/MapaRuta";
import { tonoDeParada } from "@/components/recorridos/tonoParada";
import { CambiarEstadoModal } from "@/components/tickets/CambiarEstadoModal";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDuracion, formatHora, formatKm } from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";
import { ETIQUETA_PARADA } from "@/types";
import type { EstadoTicket, Recorrido, Ticket } from "@/types";
import type { AccionDisponible } from "./AccionParada";
import { ConfirmarRetornoModal } from "./ConfirmarRetornoModal";
import { ParadaCadete } from "./ParadaCadete";

interface Calculo {
  n: number;
  recorrido: Recorrido | null;
  error: string | null;
}

/**
 * Pantalla principal del cadete: el recorrido del día ordenado, el mapa y el
 * botón de lo que toca hacer en cada punto. Se recalcula sola cada vez que el
 * cadete confirma un paso, porque el recorrido que queda cambia.
 */
export function CadeteRuta() {
  const sesion = useAppStore((state) => state.sesion);
  const tickets = useAppStore((state) => state.tickets);
  const empleadoId = sesion?.empleadoId;

  const [pedido, setPedido] = useState(() => ({
    n: 0,
    horaInicio: new Date().toISOString(),
  }));
  const [calculo, setCalculo] = useState<Calculo | null>(null);
  const [enEstado, setEnEstado] = useState<{ ticket: Ticket; estado: EstadoTicket } | null>(null);
  const [enRetorno, setEnRetorno] = useState<Ticket | null>(null);

  const recalcular = () =>
    setPedido((actual) => ({ n: actual.n + 1, horaInicio: new Date().toISOString() }));

  useEffect(() => {
    if (!empleadoId) return;
    let vivo = true;

    recorridosApi
      .armar(empleadoId, {
        modo: "prioridad",
        horaInicio: pedido.horaInicio,
        desdeDomicilio: true,
      })
      .then((recorrido) => {
        if (vivo) setCalculo({ n: pedido.n, recorrido, error: null });
      })
      .catch((problema: unknown) => {
        if (!vivo) return;
        setCalculo({
          n: pedido.n,
          recorrido: null,
          error:
            problema instanceof ApiError
              ? problema.message
              : "No se pudo armar el recorrido.",
        });
      });

    return () => {
      vivo = false;
    };
  }, [empleadoId, pedido]);

  const cargando = calculo?.n !== pedido.n;
  const recorrido = calculo?.n === pedido.n ? calculo.recorrido : null;

  const puntos: PuntoMapa[] = useMemo(
    () =>
      !recorrido
        ? []
        : [
            {
              id: "salida",
              coordenada: recorrido.inicio,
              etiqueta: "S",
              titulo: "Salida",
              tono: "slate" as const,
            },
            ...recorrido.paradas.map((parada) => ({
              id: parada.id,
              coordenada: parada.coordenada,
              etiqueta: String(parada.orden),
              titulo: `${parada.orden}. ${ETIQUETA_PARADA[parada.tipo]} ${parada.numero}`,
              tono: tonoDeParada(parada),
            })),
          ],
    [recorrido],
  );

  const abrirAccion = (ticketId: string, accion: AccionDisponible) => {
    const ticket = tickets.find((t) => t.id === ticketId);
    if (!ticket) return;
    if (accion.retorno) setEnRetorno(ticket);
    else if (accion.estado) setEnEstado({ ticket, estado: accion.estado });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Mi recorrido
          </h1>
          <p className="text-sm text-slate-500">
            {recorrido
              ? `${recorrido.paradas.length} paradas · ${formatKm(recorrido.distanciaKm)} · ${formatDuracion(recorrido.duracionMin)}`
              : "Ordenado por urgencia y cercanía"}
          </p>
        </div>
        <Button
          variante="secundario"
          tamano="sm"
          cargando={cargando}
          onClick={recalcular}
        >
          Recalcular
        </Button>
      </div>

      {recorrido && recorrido.paradas.length > 0 && (
        <>
          <MapaRuta
            puntos={puntos}
            geometria={recorrido.geometria}
            className="h-64 ring-1 ring-slate-200"
          />

          <div className="flex items-center justify-between gap-2 rounded-lg bg-white px-4 py-2.5 text-sm shadow-sm ring-1 ring-slate-200">
            <span className="text-slate-500">
              Salida {formatHora(recorrido.horaInicio)}
            </span>
            <span className="font-medium text-slate-800">
              Termina ~{formatHora(recorrido.paradas.at(-1)?.llegadaEstimada)}
            </span>
          </div>

          {recorrido.motor === "estimado" && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-inset ring-amber-200">
              Sin conexión con el ruteo: las distancias y los horarios son estimados.
            </p>
          )}

          {recorrido.sinUbicar.length > 0 && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-inset ring-amber-200">
              Quedaron fuera del recorrido por falta de dirección en el mapa:{" "}
              {recorrido.sinUbicar.join(", ")}. Consultá con la oficina.
            </p>
          )}

          <div className="space-y-3">
            {recorrido.paradas.map((parada, indice) => {
              const ticket = tickets.find((t) => t.id === parada.ticketId);
              if (!ticket) return null;
              return (
                <ParadaCadete
                  key={parada.id}
                  parada={parada}
                  estado={ticket.estado}
                  proxima={indice === 0}
                  onAccion={(accion) => abrirAccion(parada.ticketId, accion)}
                />
              );
            })}
          </div>
        </>
      )}

      {cargando && !recorrido && (
        <p className="py-10 text-center text-sm text-slate-500">Armando el recorrido…</p>
      )}

      {!cargando && !recorrido && (
        <div className="rounded-xl border border-slate-200 bg-white">
          <EmptyState
            titulo="No tenés nada pendiente"
            mensaje={calculo?.error ?? "Cuando la oficina te asigne un envío aparece acá."}
            accion={
              <Button variante="secundario" tamano="sm" onClick={recalcular}>
                Actualizar
              </Button>
            }
          />
        </div>
      )}

      {enEstado && (
        <CambiarEstadoModal
          key={`${enEstado.ticket.id}-${enEstado.estado}`}
          ticket={enEstado.ticket}
          nuevoEstado={enEstado.estado}
          onCerrar={() => {
            setEnEstado(null);
            recalcular();
          }}
        />
      )}
      {enRetorno && (
        <ConfirmarRetornoModal
          ticket={enRetorno}
          onCerrar={() => {
            setEnRetorno(null);
            recalcular();
          }}
        />
      )}
    </div>
  );
}
