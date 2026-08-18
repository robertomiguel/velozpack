import type { EstadoTicket, Ticket, TipoServicio } from "@/types";

export interface FiltrosTicket {
  texto: string;
  estado: EstadoTicket | "";
  cadeteId: string;
  clienteId: string;
  tipoServicio: TipoServicio | "";
}

export const FILTROS_INICIALES: FiltrosTicket = {
  texto: "",
  estado: "",
  cadeteId: "",
  clienteId: "",
  tipoServicio: "",
};

export function aplicarFiltros(tickets: Ticket[], filtros: FiltrosTicket): Ticket[] {
  const texto = filtros.texto.trim().toLowerCase();

  return tickets.filter((ticket) => {
    if (filtros.estado && ticket.estado !== filtros.estado) return false;
    if (filtros.clienteId && ticket.clienteId !== filtros.clienteId) return false;
    if (filtros.cadeteId && ticket.cadeteId !== filtros.cadeteId) return false;
    if (filtros.tipoServicio && ticket.tipoServicio !== filtros.tipoServicio)
      return false;
    if (!texto) return true;

    return [
      ticket.numero,
      ticket.descripcion,
      ticket.origen.calle,
      ticket.origen.localidad,
      ticket.destino.calle,
      ticket.destino.localidad,
    ]
      .join(" ")
      .toLowerCase()
      .includes(texto);
  });
}
