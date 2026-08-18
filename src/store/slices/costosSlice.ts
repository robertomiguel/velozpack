import { createId } from "@/lib/id";
import { TARIFAS_SEED } from "@/lib/seed";
import type { ID, Tarifa, TarifaInput } from "@/types";
import type { SliceCreator } from "../types";

export interface CostosSlice {
  tarifas: Tarifa[];
  agregarTarifa: (input: TarifaInput) => Tarifa;
  actualizarTarifa: (id: ID, input: TarifaInput) => void;
  eliminarTarifa: (id: ID) => void;
}

export const createCostosSlice: SliceCreator<CostosSlice> = (set) => ({
  tarifas: TARIFAS_SEED,

  agregarTarifa: (input) => {
    const tarifa: Tarifa = { ...input, id: createId("tar") };
    set((state) => ({ tarifas: [...state.tarifas, tarifa] }));
    return tarifa;
  },

  actualizarTarifa: (id, input) =>
    set((state) => ({
      tarifas: state.tarifas.map((tarifa) =>
        tarifa.id === id ? { ...input, id } : tarifa,
      ),
    })),

  eliminarTarifa: (id) =>
    set((state) => ({
      tarifas: state.tarifas.filter((tarifa) => tarifa.id !== id),
    })),
});
