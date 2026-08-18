import type { Cliente, ClienteInput, ID } from "@/types";
import { ApiError, ejecutar, estado } from "./client";

function validar(input: ClienteInput, idActual?: ID) {
  const { clientes } = estado();
  const duplicado = clientes.find(
    (c) =>
      c.id !== idActual &&
      (c.cuit.replace(/\D/g, "") === input.cuit.replace(/\D/g, "") ||
        c.codigo.trim().toLowerCase() === input.codigo.trim().toLowerCase()),
  );
  if (duplicado) {
    throw new ApiError(
      `Ya existe un cliente con ese CUIT o código (${duplicado.codigo}).`,
    );
  }
  if (input.condicionPago === "cuenta_corriente" && input.limiteCredito <= 0) {
    throw new ApiError(
      "Un cliente en cuenta corriente necesita un límite de crédito mayor a cero.",
    );
  }
}

export const clientesApi = {
  listar: () => ejecutar(() => estado().clientes),

  obtener: (id: ID) =>
    ejecutar(() => {
      const cliente = estado().clientes.find((c) => c.id === id);
      if (!cliente) throw new ApiError("El cliente no existe.");
      return cliente;
    }),

  crear: (input: ClienteInput): Promise<Cliente> =>
    ejecutar(() => {
      validar(input);
      return estado().agregarCliente(input);
    }),

  actualizar: (id: ID, input: ClienteInput): Promise<void> =>
    ejecutar(() => {
      validar(input, id);
      estado().actualizarCliente(id, input);
    }),

  eliminar: (id: ID): Promise<void> =>
    ejecutar(() => {
      const { tickets, eliminarCliente } = estado();
      const propios = tickets.filter((t) => t.clienteId === id);
      if (propios.length) {
        throw new ApiError(
          `No se puede eliminar: tiene ${propios.length} envío(s) asociados. Marcalo como inactivo.`,
        );
      }
      eliminarCliente(id);
    }),
};
