import { createId } from "@/lib/id";
import { CLIENTES_SEED } from "@/lib/seed";
import type { Cliente, ClienteInput, ID } from "@/types";
import type { SliceCreator } from "../types";

export interface ClientesSlice {
  clientes: Cliente[];
  agregarCliente: (input: ClienteInput) => Cliente;
  actualizarCliente: (id: ID, input: ClienteInput) => void;
  eliminarCliente: (id: ID) => void;
}

export const createClientesSlice: SliceCreator<ClientesSlice> = (set) => ({
  clientes: CLIENTES_SEED,

  agregarCliente: (input) => {
    const cliente: Cliente = { ...input, id: createId("cli") };
    set((state) => ({ clientes: [...state.clientes, cliente] }));
    return cliente;
  },

  actualizarCliente: (id, input) =>
    set((state) => ({
      clientes: state.clientes.map((cliente) =>
        cliente.id === id ? { ...input, id } : cliente,
      ),
    })),

  eliminarCliente: (id) =>
    set((state) => ({
      clientes: state.clientes.filter((cliente) => cliente.id !== id),
    })),
});
