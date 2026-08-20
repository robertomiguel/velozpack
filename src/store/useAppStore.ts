"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { createClientesSlice } from "./slices/clientesSlice";
import { createCostosSlice } from "./slices/costosSlice";
import { createEmpleadosSlice } from "./slices/empleadosSlice";
import { createSesionSlice } from "./slices/sesionSlice";
import { createTicketsSlice } from "./slices/ticketsSlice";
import { createUiSlice } from "./slices/uiSlice";
import { createVehiculosSlice } from "./slices/vehiculosSlice";
import { createCodigoSeguimiento } from "@/lib/id";
import { USUARIOS_SEED } from "@/lib/seed";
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
      ...createSesionSlice(...args),
      ...createClientesSlice(...args),
      ...createVehiculosSlice(...args),
      ...createCostosSlice(...args),
      ...createTicketsSlice(...args),
      ...createUiSlice(...args),
    }),
    {
      name: STORAGE_KEY,
      version: 3,
      // Las migraciones son acumulativas y conservan siempre los datos cargados
      // en el navegador: solo tocan lo que cambió de forma.
      migrate: (persistido, version) => {
        let guardado = persistido as Partial<AppState>;

        // v2: los usuarios pasaron a tener nombre de ingreso y contraseña propia.
        if (version < 2) {
          guardado = { ...guardado, usuarios: USUARIOS_SEED, sesion: null };
        }
        // v3: cada envío lleva su código público de seguimiento.
        if (version < 3) {
          guardado = {
            ...guardado,
            tickets: (guardado.tickets ?? []).map((ticket) =>
              ticket.codigoSeguimiento
                ? ticket
                : { ...ticket, codigoSeguimiento: createCodigoSeguimiento() },
            ),
          };
        }
        return guardado;
      },
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        usuarios: state.usuarios,
        sesion: state.sesion,
        empleados: state.empleados,
        clientes: state.clientes,
        tiposVehiculo: state.tiposVehiculo,
        tarifas: state.tarifas,
        tickets: state.tickets,
        proximoNumero: state.proximoNumero,
      }),
    },
  ),
);
