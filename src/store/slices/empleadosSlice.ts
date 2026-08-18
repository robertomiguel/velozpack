import { createId } from "@/lib/id";
import { EMPLEADOS_SEED } from "@/lib/seed";
import type { Empleado, EmpleadoInput, ID } from "@/types";
import type { SliceCreator } from "../types";

export interface EmpleadosSlice {
  empleados: Empleado[];
  agregarEmpleado: (input: EmpleadoInput) => Empleado;
  actualizarEmpleado: (id: ID, input: EmpleadoInput) => void;
  eliminarEmpleado: (id: ID) => void;
}

export const createEmpleadosSlice: SliceCreator<EmpleadosSlice> = (set) => ({
  empleados: EMPLEADOS_SEED,

  agregarEmpleado: (input) => {
    const empleado: Empleado = { ...input, id: createId("emp") };
    set((state) => ({ empleados: [...state.empleados, empleado] }));
    return empleado;
  },

  actualizarEmpleado: (id, input) =>
    set((state) => ({
      empleados: state.empleados.map((empleado) =>
        empleado.id === id ? { ...input, id } : empleado,
      ),
    })),

  eliminarEmpleado: (id) =>
    set((state) => ({
      empleados: state.empleados.filter((empleado) => empleado.id !== id),
    })),
});
