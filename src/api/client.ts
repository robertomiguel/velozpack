import { useAppStore } from "@/store/useAppStore";
import type { AppState } from "@/store/types";

/**
 * Capa de acceso a datos del MVP.
 *
 * Hoy resuelve todo contra el store en memoria (persistido en localStorage),
 * pero la firma es asíncrona a propósito: cuando exista un backend real solo
 * hay que reemplazar el cuerpo de estas funciones por un `fetch`.
 */

export class ApiError extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "ApiError";
  }
}

/** Latencia simulada para que la UI ejercite sus estados de carga. */
export function latencia(ms = 120): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function estado(): AppState {
  return useAppStore.getState();
}

/** Nombre que queda registrado en el historial de los envíos. */
export function usuarioActual(): string {
  return estado().sesion?.nombre ?? "Sistema";
}

export async function ejecutar<T>(operacion: () => T): Promise<T> {
  await latencia();
  return operacion();
}
