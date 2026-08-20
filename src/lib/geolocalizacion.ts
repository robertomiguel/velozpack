import type { Coordenada } from "@/types";

/**
 * Ubicación del dispositivo. Es la vía rápida para cargar el retiro desde el
 * teléfono: el cliente toca un botón en vez de escribir su propia dirección.
 *
 * El navegador solo la entrega en contextos seguros (https o localhost) y con
 * permiso explícito del usuario; los mensajes de error están escritos para que
 * el cliente entienda qué hacer, no para diagnosticar.
 */
const TIEMPO_LIMITE_MS = 12_000;

/** Cuánto vale reusar una lectura anterior antes de volver a pedirla. */
const ANTIGUEDAD_MAXIMA_MS = 60_000;

export class GeoPermisoError extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "GeoPermisoError";
  }
}

function traducir(error: GeolocationPositionError): GeoPermisoError {
  if (error.code === error.PERMISSION_DENIED) {
    return new GeoPermisoError(
      "No nos diste permiso para usar tu ubicación. Podés escribir la dirección.",
    );
  }
  if (error.code === error.TIMEOUT) {
    return new GeoPermisoError("El GPS tardó demasiado. Probá escribir la dirección.");
  }
  return new GeoPermisoError("No pudimos ubicarte. Escribí la dirección.");
}

export function hayGeolocalizacion(): boolean {
  return typeof navigator !== "undefined" && "geolocation" in navigator;
}

export function coordenadaActual(): Promise<Coordenada> {
  if (!hayGeolocalizacion()) {
    return Promise.reject(
      new GeoPermisoError("Este dispositivo no puede darnos tu ubicación."),
    );
  }

  return new Promise((resolver, rechazar) => {
    navigator.geolocation.getCurrentPosition(
      (posicion) =>
        resolver({
          lat: posicion.coords.latitude,
          lng: posicion.coords.longitude,
        }),
      (error) => rechazar(traducir(error)),
      {
        enableHighAccuracy: true,
        timeout: TIEMPO_LIMITE_MS,
        maximumAge: ANTIGUEDAD_MAXIMA_MS,
      },
    );
  });
}
