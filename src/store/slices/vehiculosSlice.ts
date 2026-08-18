import { createId } from "@/lib/id";
import { TIPOS_VEHICULO_SEED } from "@/lib/seed";
import type { ID, TipoVehiculo, TipoVehiculoInput } from "@/types";
import type { SliceCreator } from "../types";

export interface VehiculosSlice {
  tiposVehiculo: TipoVehiculo[];
  agregarTipoVehiculo: (input: TipoVehiculoInput) => TipoVehiculo;
  actualizarTipoVehiculo: (id: ID, input: TipoVehiculoInput) => void;
  eliminarTipoVehiculo: (id: ID) => void;
}

export const createVehiculosSlice: SliceCreator<VehiculosSlice> = (set) => ({
  tiposVehiculo: TIPOS_VEHICULO_SEED,

  agregarTipoVehiculo: (input) => {
    const tipo: TipoVehiculo = { ...input, id: createId("veh") };
    set((state) => ({ tiposVehiculo: [...state.tiposVehiculo, tipo] }));
    return tipo;
  },

  actualizarTipoVehiculo: (id, input) =>
    set((state) => ({
      tiposVehiculo: state.tiposVehiculo.map((tipo) =>
        tipo.id === id ? { ...input, id } : tipo,
      ),
    })),

  eliminarTipoVehiculo: (id) =>
    set((state) => ({
      tiposVehiculo: state.tiposVehiculo.filter((tipo) => tipo.id !== id),
    })),
});
