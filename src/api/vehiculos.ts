import type { ID, TipoVehiculo, TipoVehiculoInput } from "@/types";
import { ApiError, ejecutar, estado } from "./client";

function validar(input: TipoVehiculoInput, idActual?: ID) {
  const duplicado = estado().tiposVehiculo.find(
    (v) =>
      v.id !== idActual &&
      v.nombre.trim().toLowerCase() === input.nombre.trim().toLowerCase(),
  );
  if (duplicado) throw new ApiError("Ya existe un tipo de vehículo con ese nombre.");
  if (input.capacidadKg <= 0) throw new ApiError("La capacidad debe ser mayor a cero.");
}

export const vehiculosApi = {
  listar: () => ejecutar(() => estado().tiposVehiculo),

  crear: (input: TipoVehiculoInput): Promise<TipoVehiculo> =>
    ejecutar(() => {
      validar(input);
      return estado().agregarTipoVehiculo(input);
    }),

  actualizar: (id: ID, input: TipoVehiculoInput): Promise<void> =>
    ejecutar(() => {
      validar(input, id);
      estado().actualizarTipoVehiculo(id, input);
    }),

  eliminar: (id: ID): Promise<void> =>
    ejecutar(() => {
      const { empleados, eliminarTipoVehiculo } = estado();
      const asignados = empleados.filter((e) => e.tipoVehiculoId === id);
      if (asignados.length) {
        throw new ApiError(
          `No se puede eliminar: ${asignados.length} empleado(s) lo tienen asignado.`,
        );
      }
      eliminarTipoVehiculo(id);
    }),
};
