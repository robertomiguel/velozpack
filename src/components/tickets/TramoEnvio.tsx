"use client";

import { useEffect, useMemo, useState } from "react";
import { MapaRuta } from "@/components/mapa/MapaRuta";
import type { PuntoMapa } from "@/components/mapa/MapaRuta";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { formatDuracion, formatKm, redondear } from "@/lib/format";
import { coordenadaDe } from "@/lib/geo";
import { calcularRuta } from "@/lib/ruteo";
import type { RutaCalculada } from "@/lib/ruteo";
import type { Coordenada, Ubicacion } from "@/types";

interface Props {
  origen: Ubicacion;
  destino: Ubicacion;
  /** Distancia cargada en el formulario, la que termina tarifando el envío. */
  distanciaKm: number;
  onDistancia: (km: number) => void;
}

/**
 * Traza el tramo retiro → entrega sobre el mapa y calcula su distancia real por
 * calle. El operador decide si la lleva al campo de distancia: es la que tarifa.
 */
export function TramoEnvio({ origen, destino, distanciaKm, onDistancia }: Props) {
  const desde = coordenadaDe(origen);
  const hasta = coordenadaDe(destino);

  if (!desde || !hasta) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 px-4 py-3 text-xs text-slate-500">
        Ubicá el retiro y la entrega en el mapa para ver el recorrido y calcular la
        distancia real por calle.
      </div>
    );
  }

  return (
    <TramoRuteado
      desde={desde}
      hasta={hasta}
      distanciaKm={distanciaKm}
      onDistancia={onDistancia}
    />
  );
}

interface PropsRuteado {
  desde: Coordenada;
  hasta: Coordenada;
  distanciaKm: number;
  onDistancia: (km: number) => void;
}

function TramoRuteado({ desde, hasta, distanciaKm, onDistancia }: PropsRuteado) {
  const clave = `${desde.lat},${desde.lng}|${hasta.lat},${hasta.lng}`;
  const [calculada, setCalculada] = useState<{ clave: string; ruta: RutaCalculada } | null>(
    null,
  );

  useEffect(() => {
    let vivo = true;
    calcularRuta([desde, hasta]).then((ruta) => {
      if (vivo) setCalculada({ clave, ruta });
    });
    return () => {
      vivo = false;
    };
    // `clave` resume las coordenadas: cambia solo cuando se mueve alguno de los puntos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  const ruta = calculada?.clave === clave ? calculada.ruta : null;
  const kmReales = ruta ? redondear(ruta.distanciaKm) : null;
  const coincide = kmReales !== null && Math.abs(kmReales - distanciaKm) < 0.05;

  // Memorizado: `MapaRuta` redibuja los marcadores cada vez que cambia el arreglo.
  const puntos: PuntoMapa[] = useMemo(
    () => [
      { id: "origen", coordenada: desde, etiqueta: "A", titulo: "Retiro", tono: "azul" },
      { id: "destino", coordenada: hasta, etiqueta: "B", titulo: "Entrega", tono: "marca" },
    ],
    // `clave` resume las coordenadas de los dos puntos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [clave],
  );

  return (
    <div className="space-y-2 rounded-lg border border-slate-200 p-3">
      <MapaRuta puntos={puntos} geometria={ruta?.geometria} className="h-56" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-600">
          {!ruta && "Calculando el recorrido…"}
          {ruta && kmReales !== null && (
            <>
              <strong className="text-slate-800">{formatKm(kmReales)}</strong> por calle ·{" "}
              {formatDuracion(ruta.duracionMin)} de viaje
              {ruta.motor === "estimado" && (
                <span className="ml-1 text-amber-700">(estimado, sin ruteo)</span>
              )}
            </>
          )}
        </p>

        {kmReales !== null && (
          <Button
            type="button"
            variante={coincide ? "fantasma" : "secundario"}
            tamano="sm"
            disabled={coincide}
            icono={<Icon nombre={coincide ? "check" : "flecha"} className="size-3.5" />}
            onClick={() => onDistancia(kmReales)}
          >
            {coincide ? "Distancia aplicada" : `Usar ${formatKm(kmReales)}`}
          </Button>
        )}
      </div>
    </div>
  );
}
