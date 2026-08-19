import type { Coordenada, MotorRuteo } from "@/types";
import { distanciaHaversineKm } from "./geo";

/**
 * Ruteo por calle contra OSRM (OpenStreetMap). Devuelve la distancia y el tiempo
 * reales del trayecto, no la línea recta.
 *
 * El servidor público es de demostración: si no contesta, si tarda demasiado o si
 * hay demasiados puntos, se cae a una estimación (línea recta × factor de calle) y
 * el resultado queda marcado con `motor: "estimado"` para que la pantalla lo avise.
 */
const OSRM_URL = "https://router.project-osrm.org";
const PERFIL = "driving";

const TIEMPO_LIMITE_MS = 15_000;
/** Tope de puntos por consulta a la matriz en el servidor público. */
const MAX_PUNTOS_MATRIZ = 90;

/** Cuánto más largo es el recorrido por calle que la línea recta. */
export const FACTOR_CALLE = 1.35;
/** Velocidad media de reparto urbano, para estimar tiempos sin ruteo. */
export const VELOCIDAD_URBANA_KMH = 22;

export interface Tramo {
  distanciaKm: number;
  duracionMin: number;
}

export interface RutaCalculada extends Tramo {
  /** Un tramo por cada par de puntos consecutivos. */
  tramos: Tramo[];
  /** Polilínea del trayecto en pares `[lng, lat]`. */
  geometria: [number, number][];
  motor: MotorRuteo;
}

export interface MatrizViaje {
  distanciasKm: number[][];
  duracionesMin: number[][];
  motor: MotorRuteo;
}

function comoTexto(puntos: Coordenada[]): string {
  return puntos.map((punto) => `${punto.lng},${punto.lat}`).join(";");
}

function tramoEstimado(desde: Coordenada, hasta: Coordenada): Tramo {
  const distanciaKm = distanciaHaversineKm(desde, hasta) * FACTOR_CALLE;
  return {
    distanciaKm,
    duracionMin: (distanciaKm / VELOCIDAD_URBANA_KMH) * 60,
  };
}

function rutaEstimada(puntos: Coordenada[]): RutaCalculada {
  const tramos = puntos.slice(1).map((punto, indice) => tramoEstimado(puntos[indice], punto));
  return {
    tramos,
    distanciaKm: tramos.reduce((total, tramo) => total + tramo.distanciaKm, 0),
    duracionMin: tramos.reduce((total, tramo) => total + tramo.duracionMin, 0),
    geometria: puntos.map((punto) => [punto.lng, punto.lat]),
    motor: "estimado",
  };
}

function matrizEstimada(puntos: Coordenada[]): MatrizViaje {
  const distanciasKm = puntos.map((origen) =>
    puntos.map((destino) => tramoEstimado(origen, destino).distanciaKm),
  );
  return {
    distanciasKm,
    duracionesMin: distanciasKm.map((fila) =>
      fila.map((km) => (km / VELOCIDAD_URBANA_KMH) * 60),
    ),
    motor: "estimado",
  };
}

async function consultarOsrm(url: string): Promise<Record<string, unknown> | undefined> {
  try {
    const respuesta = await fetch(url, { signal: AbortSignal.timeout(TIEMPO_LIMITE_MS) });
    if (!respuesta.ok) return undefined;
    const datos = (await respuesta.json()) as Record<string, unknown>;
    return datos.code === "Ok" ? datos : undefined;
  } catch {
    return undefined;
  }
}

interface RespuestaRuta {
  distance?: number;
  duration?: number;
  geometry?: { coordinates?: [number, number][] };
  legs?: { distance?: number; duration?: number }[];
}

/** Traza el recorrido que pasa por los puntos en el orden dado. */
export async function calcularRuta(puntos: Coordenada[]): Promise<RutaCalculada> {
  if (puntos.length < 2) {
    return {
      tramos: [],
      distanciaKm: 0,
      duracionMin: 0,
      geometria: puntos.map((punto) => [punto.lng, punto.lat]),
      motor: "estimado",
    };
  }

  const datos = await consultarOsrm(
    `${OSRM_URL}/route/v1/${PERFIL}/${comoTexto(puntos)}` +
      "?overview=full&geometries=geojson&annotations=false",
  );
  const ruta = (datos?.routes as RespuestaRuta[] | undefined)?.[0];
  if (!ruta || typeof ruta.distance !== "number") return rutaEstimada(puntos);

  const tramos = (ruta.legs ?? []).map((tramo) => ({
    distanciaKm: (tramo.distance ?? 0) / 1000,
    duracionMin: (tramo.duration ?? 0) / 60,
  }));

  return {
    tramos: tramos.length === puntos.length - 1 ? tramos : rutaEstimada(puntos).tramos,
    distanciaKm: ruta.distance / 1000,
    duracionMin: (ruta.duration ?? 0) / 60,
    geometria: ruta.geometry?.coordinates?.length
      ? ruta.geometry.coordinates
      : puntos.map((punto) => [punto.lng, punto.lat]),
    motor: "osrm",
  };
}

/** Matriz de tiempos y distancias entre todos los puntos; alimenta al optimizador. */
export async function calcularMatriz(puntos: Coordenada[]): Promise<MatrizViaje> {
  if (puntos.length < 2) {
    return { distanciasKm: [[0]], duracionesMin: [[0]], motor: "estimado" };
  }
  if (puntos.length > MAX_PUNTOS_MATRIZ) return matrizEstimada(puntos);

  const datos = await consultarOsrm(
    `${OSRM_URL}/table/v1/${PERFIL}/${comoTexto(puntos)}?annotations=duration,distance`,
  );
  const duraciones = datos?.durations as (number | null)[][] | undefined;
  if (!duraciones?.length) return matrizEstimada(puntos);

  const distancias = datos?.distances as (number | null)[][] | undefined;
  const estimada = matrizEstimada(puntos);

  return {
    duracionesMin: duraciones.map((fila, i) =>
      fila.map((segundos, j) =>
        typeof segundos === "number" ? segundos / 60 : estimada.duracionesMin[i][j],
      ),
    ),
    distanciasKm: puntos.map((_, i) =>
      puntos.map((__, j) => {
        const metros = distancias?.[i]?.[j];
        return typeof metros === "number" ? metros / 1000 : estimada.distanciasKm[i][j];
      }),
    ),
    motor: "osrm",
  };
}
