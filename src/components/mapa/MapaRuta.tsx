"use client";

import { useEffect, useRef } from "react";
import type { Marcador, ParLngLat } from "@/lib/maplibre";
import type { Coordenada } from "@/types";
import { useMapa } from "./useMapa";

export type TonoPunto = "marca" | "azul" | "slate" | "rojo" | "violeta";

export interface PuntoMapa {
  id: string;
  coordenada: Coordenada;
  /** Lo que se ve dentro del globo: el número de parada, "A"/"B", "S" de salida… */
  etiqueta: string;
  titulo: string;
  tono: TonoPunto;
}

const TONOS: Record<TonoPunto, string> = {
  marca: "bg-marca-600 ring-marca-200",
  azul: "bg-blue-600 ring-blue-200",
  slate: "bg-slate-700 ring-slate-200",
  rojo: "bg-red-600 ring-red-200",
  violeta: "bg-violet-600 ring-violet-200",
};

const FUENTE = "recorrido";
const CAPA_BORDE = "recorrido-borde";
const CAPA_LINEA = "recorrido-linea";

interface Props {
  puntos: PuntoMapa[];
  /** Polilínea del trayecto en pares `[lng, lat]`. Sin ella solo se marcan los puntos. */
  geometria?: ParLngLat[];
  className?: string;
}

function elementoMarcador(punto: PuntoMapa): HTMLElement {
  const nodo = document.createElement("div");
  nodo.title = punto.titulo;
  nodo.className = `flex size-7 items-center justify-center rounded-full text-[11px] font-semibold text-white shadow-md ring-4 ${TONOS[punto.tono]}`;
  nodo.textContent = punto.etiqueta;
  return nodo;
}

/** Mapa de lectura: dibuja un trayecto y sus paradas numeradas. */
export function MapaRuta({ puntos, geometria, className = "h-96" }: Props) {
  const { contenedor, mapa, gl, listo, error } = useMapa({
    centro: puntos[0]?.coordenada,
    zoom: 12,
  });
  const marcadores = useRef<Marcador[]>([]);

  /**
   * Marcadores y encuadre. No dependen de que el estilo haya terminado de
   * cargar — son nodos del DOM posicionados por proyección — así que el pin se
   * ve aunque los tiles estén lentos o no lleguen nunca.
   */
  useEffect(() => {
    if (!mapa || !gl) return;

    marcadores.current.forEach((marcador) => marcador.remove());
    marcadores.current = puntos.map((punto) =>
      new gl.Marker({ element: elementoMarcador(punto) })
        .setLngLat([punto.coordenada.lng, punto.coordenada.lat])
        .addTo(mapa),
    );

    const limites = new gl.LngLatBounds();
    (geometria ?? []).forEach((par) => limites.extend(par));
    puntos.forEach((punto) => limites.extend([punto.coordenada.lng, punto.coordenada.lat]));
    if (!limites.isEmpty()) {
      // Sin estilo cargado todavía no hay nada que animar: se salta la transición.
      mapa.fitBounds(limites, { padding: 56, maxZoom: 15, duration: listo ? 500 : 0 });
    }
  }, [mapa, gl, listo, puntos, geometria]);

  // La polilínea es una capa del estilo: esa sí hay que esperarla.
  useEffect(() => {
    if (!mapa || !listo) return;

    const trazo = {
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: geometria ?? [] },
    };
    const fuente = mapa.getSource(FUENTE);
    if (fuente) {
      fuente.setData(trazo);
      return;
    }
    mapa.addSource(FUENTE, { type: "geojson", data: trazo });
    mapa.addLayer({
      id: CAPA_BORDE,
      type: "line",
      source: FUENTE,
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#ffffff", "line-width": 7, "line-opacity": 0.9 },
    });
    mapa.addLayer({
      id: CAPA_LINEA,
      type: "line",
      source: FUENTE,
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#ea3f06", "line-width": 4 },
    });
  }, [mapa, listo, geometria]);

  useEffect(() => () => {
    marcadores.current.forEach((marcador) => marcador.remove());
    marcadores.current = [];
  }, []);

  return (
    <div className={`relative overflow-hidden rounded-xl bg-slate-200 ${className}`}>
      <div ref={contenedor} className="size-full" />
      {(error || !listo) && (
        <p className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full bg-white/90 px-3 py-1 text-xs text-slate-600 shadow">
          {error ?? "Cargando mapa…"}
        </p>
      )}
    </div>
  );
}
