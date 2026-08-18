import { createId } from "@/lib/id";
import {
  CLIENTES_SEED,
  EMPLEADOS_SEED,
  PROXIMO_NUMERO_SEED,
  TARIFAS_SEED,
  TIPOS_VEHICULO_SEED,
  ticketsSeed,
} from "@/lib/seed";
import type { SliceCreator } from "../types";

export type TipoToast = "exito" | "error" | "info";

export interface Toast {
  id: string;
  tipo: TipoToast;
  mensaje: string;
}

export interface UiSlice {
  toasts: Toast[];
  /** Usuario logueado simulado; queda registrado en el historial de los envíos. */
  usuarioActual: string;
  /** Permite abrir el alta de envío desde cualquier pantalla (acceso del encabezado). */
  altaEnvioAbierta: boolean;
  abrirAltaEnvio: () => void;
  cerrarAltaEnvio: () => void;
  notificar: (mensaje: string, tipo?: TipoToast) => void;
  descartarToast: (id: string) => void;
  restaurarDemo: () => void;
}

export const createUiSlice: SliceCreator<UiSlice> = (set) => ({
  toasts: [],
  usuarioActual: "Carolina Ferreyra",
  altaEnvioAbierta: false,

  abrirAltaEnvio: () => set({ altaEnvioAbierta: true }),
  cerrarAltaEnvio: () => set({ altaEnvioAbierta: false }),

  notificar: (mensaje, tipo = "exito") =>
    set((state) => ({
      toasts: [...state.toasts, { id: createId("toast"), tipo, mensaje }],
    })),

  descartarToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  restaurarDemo: () =>
    set(() => ({
      empleados: EMPLEADOS_SEED,
      clientes: CLIENTES_SEED,
      tiposVehiculo: TIPOS_VEHICULO_SEED,
      tarifas: TARIFAS_SEED,
      tickets: ticketsSeed(),
      proximoNumero: PROXIMO_NUMERO_SEED,
    })),
});
