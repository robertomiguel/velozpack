import type { ID, Tarifa, TarifaInput } from "@/types";
import { ApiError, ejecutar, estado } from "./client";

function validar(input: TarifaInput, idActual?: ID) {
  const duplicada = estado().tarifas.find(
    (t) =>
      t.id !== idActual &&
      t.activa &&
      input.activa &&
      t.tipoServicio === input.tipoServicio &&
      t.zona === input.zona,
  );
  if (duplicada) {
    throw new ApiError(
      `Ya hay una tarifa activa para ese servicio y zona: "${duplicada.nombre}".`,
    );
  }
  if (input.precioBase <= 0) throw new ApiError("El precio base debe ser mayor a cero.");
}

export const tarifasApi = {
  listar: () => ejecutar(() => estado().tarifas),

  crear: (input: TarifaInput): Promise<Tarifa> =>
    ejecutar(() => {
      validar(input);
      return estado().agregarTarifa(input);
    }),

  actualizar: (id: ID, input: TarifaInput): Promise<void> =>
    ejecutar(() => {
      validar(input, id);
      estado().actualizarTarifa(id, input);
    }),

  eliminar: (id: ID): Promise<void> =>
    ejecutar(() => estado().eliminarTarifa(id)),
};
