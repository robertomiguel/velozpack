"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { createClientesSlice } from "./slices/clientesSlice";
import { createCostosSlice } from "./slices/costosSlice";
import { createEmpleadosSlice } from "./slices/empleadosSlice";
import { createTicketsSlice } from "./slices/ticketsSlice";
import { createUiSlice } from "./slices/uiSlice";
import { createVehiculosSlice } from "./slices/vehiculosSlice";
import type { AppState } from "./types";

export const STORAGE_KEY = "cadeteria-mvp";

/**
 * Store único con slices por dominio.
 * Persiste en localStorage; la hidratación es manual (`skipHydration`) para que
 * el render del servidor y el del cliente coincidan.
 */
export const useAppStore = create<AppState>()(
  persist(
    (...args) => ({
      ...createEmpleadosSlice(...args),
      ...createClientesSlice(...args),
      ...createVehiculosSlice(...args),
      ...createCostosSlice(...args),
      ...createTicketsSlice(...args),
      ...createUiSlice(...args),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        empleados: state.empleados,
        clientes: state.clientes,
        tiposVehiculo: state.tiposVehiculo,
        tarifas: state.tarifas,
        tickets: state.tickets,
        proximoNumero: state.proximoNumero,
        usuarioActual: state.usuarioActual,
      }),
    },
  ),
);
