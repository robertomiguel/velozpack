"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { CENTRO_DEFECTO } from "@/lib/geo";
import { cargarMapLibre, OPEN_FREE_MAP_STYLE_URL } from "@/lib/maplibre";
import type { Mapa, MapLibreGl } from "@/lib/maplibre";
import type { Coordenada } from "@/types";

interface Opciones {
  centro?: Coordenada;
  zoom?: number;
  /** En false el mapa queda como una imagen: sin arrastre ni zoom. */
  interactivo?: boolean;
}

interface EstadoMapa {
  contenedor: RefObject<HTMLDivElement | null>;
  mapa: Mapa | null;
  gl: MapLibreGl | null;
  /** El estilo terminó de cargar: recién ahí se pueden agregar capas y fuentes. */
  listo: boolean;
  error: string | null;
}

/**
 * Crea el mapa una sola vez dentro del contenedor y lo destruye al desmontar.
 * El centro y el zoom son valores iniciales: para moverlo después, el componente
 * que lo usa llama a `easeTo` o `fitBounds`.
 */
export function useMapa({ centro, zoom = 12, interactivo = true }: Opciones = {}): EstadoMapa {
  const contenedor = useRef<HTMLDivElement>(null);
  const inicial = useRef({ centro: centro ?? CENTRO_DEFECTO, zoom, interactivo });
  const cargado = useRef(false);

  const [mapa, setMapa] = useState<Mapa | null>(null);
  const [gl, setGl] = useState<MapLibreGl | null>(null);
  const [listo, setListo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    let instancia: Mapa | null = null;

    cargarMapLibre()
      .then((libreria) => {
        if (!vivo || !contenedor.current) return;
        const opciones = inicial.current;

        instancia = new libreria.Map({
          container: contenedor.current,
          style: OPEN_FREE_MAP_STYLE_URL,
          center: [opciones.centro.lng, opciones.centro.lat],
          zoom: opciones.zoom,
          interactive: opciones.interactivo,
          attributionControl: { compact: true },
        });

        if (opciones.interactivo) {
          instancia.addControl(new libreria.NavigationControl({ showCompass: false }), "top-right");
        }
        instancia.once("load", () => {
          if (!vivo) return;
          cargado.current = true;
          setListo(true);
          setError(null);
        });
        // Un error antes del `load` es el estilo o los tiles que no llegan. Los
        // errores posteriores son de un tile suelto y no valen un aviso.
        instancia.on("error", () => {
          if (vivo && !cargado.current) {
            setError("No se pudieron cargar los mapas. Revisá la conexión.");
          }
        });

        setGl(libreria);
        setMapa(instancia);
      })
      .catch((problema: unknown) => {
        if (!vivo) return;
        setError(problema instanceof Error ? problema.message : "No se pudo abrir el mapa.");
      });

    return () => {
      vivo = false;
      instancia?.remove();
    };
  }, []);

  return { contenedor, mapa, gl, listo, error };
}
