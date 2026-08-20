"use client";

import { MapaRuta } from "@/components/mapa/MapaRuta";
import { formatDuracion, formatKm } from "@/lib/format";
import type { EstadoRuta } from "./useRutaPedido";

interface Props {
  estado: EstadoRuta;
  alto?: string;
}

/**
 * El recorrido del envío, a la vista mientras se carga el pedido. Es la forma
 * más rápida que tiene el cliente de darse cuenta de que marcó mal un punto: la
 * línea se va al otro lado de la ciudad y se ve.
 */
export function MapaPedido({ estado, alto = "h-56" }: Props) {
  const { ruta } = estado;
  const conRetorno = estado.puntos.length > 2;

  return (
    <div className="space-y-1.5">
      <MapaRuta puntos={estado.puntos} geometria={ruta?.geometria} className={alto} />
      <p className="text-center text-xs text-slate-600">
        {!estado.completa && "Elegí la entrega para ver el camino y el precio."}
        {estado.completa && !ruta && "Calculando el camino…"}
        {ruta && (
          <>
            <strong className="text-slate-800">{formatKm(ruta.distanciaKm)}</strong> de
            recorrido · {formatDuracion(ruta.duracionMin)} de viaje
            {conRetorno && ", con el retorno"}
            {ruta.motor === "estimado" && (
              <span className="ml-1 text-amber-700">· estimado</span>
            )}
          </>
        )}
      </p>
    </div>
  );
}
