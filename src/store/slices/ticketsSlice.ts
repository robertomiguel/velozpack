import { createCodigoSeguimiento, createId } from "@/lib/id";
import { PROXIMO_NUMERO_SEED, ticketsSeed } from "@/lib/seed";
import type { EventoTicket, ID, Ticket, TicketInput } from "@/types";
import type { SliceCreator } from "../types";

export interface TicketsSlice {
  tickets: Ticket[];
  proximoNumero: number;
  agregarTicket: (input: TicketInput, usuario: string) => Ticket;
  actualizarTicket: (id: ID, input: TicketInput) => void;
  /** Actualización parcial + registro opcional de evento de seguimiento. */
  parchearTicket: (
    id: ID,
    cambios: Partial<Ticket>,
    evento?: Omit<EventoTicket, "id">,
  ) => void;
  eliminarTicket: (id: ID) => void;
}

export const createTicketsSlice: SliceCreator<TicketsSlice> = (set) => ({
  tickets: ticketsSeed(),
  proximoNumero: PROXIMO_NUMERO_SEED,

  agregarTicket: (input, usuario) => {
    const ahora = new Date().toISOString();
    let creado: Ticket | undefined;

    set((state) => {
      const ticket: Ticket = {
        ...input,
        id: createId("tic"),
        numero: `ENV-${state.proximoNumero}`,
        codigoSeguimiento: createCodigoSeguimiento(),
        createdAt: ahora,
        historial: [
          {
            id: createId("ev"),
            estado: input.estado,
            fecha: ahora,
            usuario,
            nota: "Alta del envío",
          },
        ],
      };
      creado = ticket;
      return {
        tickets: [ticket, ...state.tickets],
        proximoNumero: state.proximoNumero + 1,
      };
    });

    return creado as Ticket;
  },

  actualizarTicket: (id, input) =>
    set((state) => ({
      tickets: state.tickets.map((ticket) =>
        ticket.id === id
          ? {
              ...ticket,
              ...input,
              id: ticket.id,
              numero: ticket.numero,
              historial: ticket.historial,
              createdAt: ticket.createdAt,
            }
          : ticket,
      ),
    })),

  parchearTicket: (id, cambios, evento) =>
    set((state) => ({
      tickets: state.tickets.map((ticket) =>
        ticket.id === id
          ? {
              ...ticket,
              ...cambios,
              historial: evento
                ? [...ticket.historial, { ...evento, id: createId("ev") }]
                : ticket.historial,
            }
          : ticket,
      ),
    })),

  eliminarTicket: (id) =>
    set((state) => ({
      tickets: state.tickets.filter((ticket) => ticket.id !== id),
    })),
});
