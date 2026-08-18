"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useAppStore } from "./useAppStore";

const suscribir = (avisar: () => void) =>
  useAppStore.persist.onFinishHydration(avisar);

const estadoCliente = () => useAppStore.persist.hasHydrated();
const estadoServidor = () => false;

/**
 * Dispara la rehidratación desde localStorage y avisa cuándo terminó.
 * Evita diferencias entre el HTML del servidor y el primer render del cliente.
 */
export function useHydrated(): boolean {
  useEffect(() => {
    if (!useAppStore.persist.hasHydrated()) {
      void useAppStore.persist.rehydrate();
    }
  }, []);

  return useSyncExternalStore(suscribir, estadoCliente, estadoServidor);
}
