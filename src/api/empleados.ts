import { ESTADOS_ABIERTOS } from "@/types";
import type { Empleado, EmpleadoInput, ID } from "@/types";
import { ApiError, ejecutar, estado } from "./client";

function validar(input: EmpleadoInput, idActual?: ID) {
  const { empleados } = estado();
  const duplicado = empleados.find(
    (e) =>
      e.id !== idActual &&
      (e.dni.trim() === input.dni.trim() ||
        e.legajo.trim().toLowerCase() === input.legajo.trim().toLowerCase()),
  );
  if (duplicado) {
    throw new ApiError(
      `Ya existe un empleado con ese DNI o legajo (${duplicado.legajo}).`,
    );
  }
  if (input.rol === "cadete" && !input.tipoVehiculoId) {
    throw new ApiError("Un cadete necesita un tipo de vehículo asignado.");
  }
}

export const empleadosApi = {
  listar: () => ejecutar(() => estado().empleados),

  obtener: (id: ID) =>
    ejecutar(() => {
      const empleado = estado().empleados.find((e) => e.id === id);
      if (!empleado) throw new ApiError("El empleado no existe.");
      return empleado;
    }),

  crear: (input: EmpleadoInput): Promise<Empleado> =>
    ejecutar(() => {
      validar(input);
      return estado().agregarEmpleado(input);
    }),

  actualizar: (id: ID, input: EmpleadoInput): Promise<void> =>
    ejecutar(() => {
      validar(input, id);
      estado().actualizarEmpleado(id, input);
    }),

  eliminar: (id: ID): Promise<void> =>
    ejecutar(() => {
      const { tickets, eliminarEmpleado } = estado();
      const abiertos = tickets.filter(
        (t) => t.cadeteId === id && ESTADOS_ABIERTOS.includes(t.estado),
      );
      if (abiertos.length) {
        throw new ApiError(
          `No se puede eliminar: tiene ${abiertos.length} envío(s) en curso.`,
        );
      }
      eliminarEmpleado(id);
    }),
};
