"use client";

import { useEffect, useMemo, useState } from "react";
import type { PuntoMapa } from "@/components/mapa/MapaRuta";
import { coordenadaDe } from "@/lib/geo";
import { calcularRuta } from "@/lib/ruteo";
import type { RutaCalculada } from "@/lib/ruteo";
import type { Coordenada, Ubicacion } from "@/types";

export interface EstadoRuta {
  /** Retiro y entrega ubicados: recién ahí hay un recorrido que trazar. */
  completa: boolean;
  ruta: RutaCalculada | null;
  /** Marcadores de lo que ya está ubicado, aunque falte algún punto. */
  puntos: PuntoMapa[];
  /** Kilómetros de retiro a entrega: es lo que tarifa el envío. */
  distanciaKm: number;
}

const clavear = (coordenadas: (Coordenada | undefined)[]) =>
  coordenadas
    .map((punto) => (punto ? `${punto.lat.toFixed(6)},${punto.lng.toFixed(6)}` : "-"))
    .join("|");

/**
 * Traza el recorrido del pedido a medida que el cliente completa los puntos. El
 * mapa arranca marcado desde el primer punto ubicado — el retiro ya viene con
 * las coordenadas de la cuenta — y la línea aparece al elegir la entrega.
 *
 * Vive en el formulario y no dentro del mapa para que el resumen final muestre
 * el mismo trayecto sin volver a pedirlo al servicio de ruteo.
 */
export function useRutaPedido(
  origen: Ubicacion,
  destino: Ubicacion,
  retorno?: Ubicacion,
): EstadoRuta {
  const desde = coordenadaDe(origen);
  const hasta = coordenadaDe(destino);
  const vuelta = retorno ? coordenadaDe(retorno) : undefined;

  // `clave` resume el estado del recorrido: cambia solo si se mueve algún punto.
  const clave = clavear([desde, hasta, vuelta]);
  const completa = !!desde && !!hasta;

  const puntos: PuntoMapa[] = useMemo(() => {
    const marcas: PuntoMapa[] = [];
    if (desde) {
      marcas.push({
        id: "origen",
        coordenada: desde,
        etiqueta: "A",
        titulo: "Retiro",
        tono: "azul",
      });
    }
    if (hasta) {
      marcas.push({
        id: "destino",
        coordenada: hasta,
        etiqueta: "B",
        titulo: "Entrega",
        tono: "marca",
      });
    }
    if (vuelta) {
      marcas.push({
        id: "retorno",
        coordenada: vuelta,
        etiqueta: "R",
        titulo: "Retorno",
        tono: "violeta",
      });
    }
    return marcas;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  const coordenadas = useMemo(
    () => (desde && hasta ? [desde, hasta, ...(vuelta ? [vuelta] : [])] : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [clave],
  );

  const [calculada, setCalculada] = useState<{
    clave: string;
    ruta: RutaCalculada;
  } | null>(null);

  useEffect(() => {
    if (coordenadas.length < 2) return;
    let vivo = true;
    calcularRuta(coordenadas).then((ruta) => {
      if (vivo) setCalculada({ clave, ruta });
    });
    return () => {
      vivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  const ruta = calculada?.clave === clave ? calculada.ruta : null;

  // El retorno no suma kilómetros a la tarifa: se cobra como recargo sobre el
  // tramo de retiro a entrega, que es el primero del recorrido.
  const distanciaKm = ruta ? (ruta.tramos[0]?.distanciaKm ?? ruta.distanciaKm) : 0;

  return { completa, ruta, puntos, distanciaKm };
}
