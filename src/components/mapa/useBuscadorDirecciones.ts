"use client";

import { useEffect, useState } from "react";
import { buscarDirecciones } from "@/lib/geocoding";
import type { SugerenciaDireccion } from "@/lib/geocoding";
import type { Coordenada } from "@/types";

/** Cuánto se espera después de la última tecla antes de salir a buscar. */
export const ESPERA_TIPEO_MS = 350;
/** Con menos letras que esto el geocodificador devuelve cualquier cosa. */
export const MINIMO_BUSQUEDA = 3;

interface Opciones {
  /** Sesga los resultados hacia esta zona. */
  cerca?: Coordenada;
  /** En false no se busca nada: la lista está cerrada o el campo ya se resolvió. */
  activo?: boolean;
}

export interface EstadoBusqueda {
  buscando: boolean;
  sugerencias: SugerenciaDireccion[];
  aviso: string | null;
}

/**
 * Autocompletado de direcciones con espera de tipeo: una sola consulta por
 * pausa, y la anterior se cancela. Lo usan el buscador en línea del pedido y el
 * selector sobre el mapa, que necesitan exactamente el mismo comportamiento.
 */
export function useBuscadorDirecciones(
  texto: string,
  { cerca, activo = true }: Opciones = {},
): EstadoBusqueda {
  const consulta = texto.trim();
  const buscable = activo && consulta.length >= MINIMO_BUSQUEDA;

  const [resultado, setResultado] = useState<{
    consulta: string;
    sugerencias: SugerenciaDireccion[];
    aviso: string | null;
  } | null>(null);

  // Se depende de las coordenadas sueltas y no del objeto: así un literal nuevo
  // en cada render del llamador no vuelve a disparar la búsqueda.
  const lat = cerca?.lat;
  const lng = cerca?.lng;

  useEffect(() => {
    if (!buscable) return;

    const control = new AbortController();
    const cronometro = setTimeout(() => {
      const centro = lat !== undefined && lng !== undefined ? { lat, lng } : undefined;
      buscarDirecciones(consulta, { cerca: centro, signal: control.signal })
        .then((sugerencias) => {
          if (control.signal.aborted) return;
          setResultado({
            consulta,
            sugerencias,
            aviso: sugerencias.length ? null : "Sin resultados para esa búsqueda.",
          });
        })
        .catch((problema: unknown) => {
          if (control.signal.aborted) return;
          setResultado({
            consulta,
            sugerencias: [],
            aviso: problema instanceof Error ? problema.message : "Falló la búsqueda.",
          });
        });
    }, ESPERA_TIPEO_MS);

    return () => {
      clearTimeout(cronometro);
      control.abort();
    };
  }, [consulta, buscable, lat, lng]);

  const resuelta = resultado?.consulta === consulta;

  return {
    buscando: buscable && !resuelta,
    sugerencias: buscable && resuelta ? resultado.sugerencias : [],
    aviso: buscable && resuelta ? resultado.aviso : null,
  };
}
