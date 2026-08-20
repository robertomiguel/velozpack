import type { Coordenada, Ubicacion } from "@/types";

/** Obelisco: centro por defecto del mapa cuando todavía no hay nada ubicado. */
export const CENTRO_DEFECTO: Coordenada = { lat: -34.6037, lng: -58.3816 };

const RADIO_TIERRA_KM = 6371;

export function tieneCoordenadas(
  ubicacion?: Ubicacion,
): ubicacion is Ubicacion & { lat: number; lng: number } {
  return (
    !!ubicacion &&
    typeof ubicacion.lat === "number" &&
    typeof ubicacion.lng === "number" &&
    Number.isFinite(ubicacion.lat) &&
    Number.isFinite(ubicacion.lng)
  );
}

export function coordenadaDe(ubicacion?: Ubicacion): Coordenada | undefined {
  return tieneCoordenadas(ubicacion)
    ? { lat: ubicacion.lat, lng: ubicacion.lng }
    : undefined;
}

/**
 * Texto de la dirección tal como lo espera un geocodificador. En CABA la
 * localidad y la provincia son la misma cosa, así que no se repite el tramo.
 */
export function textoDireccion(ubicacion: Ubicacion): string {
  const partes = [
    [ubicacion.calle, ubicacion.numero].filter(Boolean).join(" "),
    ubicacion.localidad,
    ubicacion.provincia,
    "Argentina",
  ].filter(Boolean);
  return [...new Set(partes)].join(", ");
}

/** Distancia en línea recta entre dos puntos. */
export function distanciaHaversineKm(a: Coordenada, b: Coordenada): number {
  const radianes = (grados: number) => (grados * Math.PI) / 180;
  const dLat = radianes(b.lat - a.lat);
  const dLng = radianes(b.lng - a.lng);
  const seno =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radianes(a.lat)) * Math.cos(radianes(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * RADIO_TIERRA_KM * Math.asin(Math.min(1, Math.sqrt(seno)));
}

export function mismaCoordenada(a?: Coordenada, b?: Coordenada): boolean {
  if (!a || !b) return a === b;
  return Math.abs(a.lat - b.lat) < 1e-7 && Math.abs(a.lng - b.lng) < 1e-7;
}

export function formatCoordenada(coordenada: Coordenada): string {
  return `${coordenada.lat.toFixed(5)}, ${coordenada.lng.toFixed(5)}`;
}
