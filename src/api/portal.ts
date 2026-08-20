import { costoDeEnvio } from "@/lib/costoTicket";
import { normalizarCodigo } from "@/lib/id";
import { zonaSugerida } from "@/lib/zonas";
import { ESTADOS_VIGENTES } from "@/types";
import type {
  EstadoTicket,
  ID,
  Prioridad,
  Ticket,
  TipoPaquete,
  TipoServicio,
  Ubicacion,
} from "@/types";
import { ApiError, ejecutar, estado, usuarioActual } from "./client";

/** Lo que carga el cliente desde el portal. Deliberadamente más corto que el alta del BO. */
export interface PedidoCliente {
  origen: Ubicacion;
  destino: Ubicacion;
  tipoServicio: TipoServicio;
  prioridad: Prioridad;
  fechaRetiro: string;
  bultos: number;
  pesoKg: number;
  distanciaKm: number;
  valorDeclarado: number;
  requiereRetorno: boolean;
  /** Solo cuando el retorno no vuelve al domicilio de retiro. */
  ubicacionRetorno?: Ubicacion;
  tipoPaquete?: TipoPaquete;
  descripcion: string;
  observaciones?: string;
}

/**
 * Vista pública de un envío: lo que ve cualquiera que tenga el código.
 *
 * Se arma a mano en vez de devolver el `Ticket` completo — el código circula por
 * WhatsApp y correo, así que acá no entran direcciones exactas, teléfonos,
 * precios, ni quién es el cadete.
 */
export interface SeguimientoPublico {
  codigo: string;
  numero: string;
  estado: EstadoTicket;
  remitente: string;
  descripcion: string;
  origen: string;
  destino: string;
  fechaRetiro: string;
  fechaEntregaEstimada?: string;
  fechaEntregaReal?: string;
  eventos: { estado: EstadoTicket; fecha: string }[];
  receptorNombre?: string;
  motivoNoEntrega?: string;
}

function zonaPublica(ubicacion: Ubicacion): string {
  const partes = [ubicacion.localidad, ubicacion.provincia].filter(Boolean);
  // En CABA la localidad y la provincia son lo mismo: no repetirlo.
  return [...new Set(partes)].join(", ");
}

function validar(pedido: PedidoCliente) {
  if (!pedido.origen.calle || !pedido.origen.localidad) {
    throw new ApiError("Completá la dirección de retiro.");
  }
  if (!pedido.destino.calle || !pedido.destino.localidad) {
    throw new ApiError("Completá la dirección de entrega.");
  }
  if (
    pedido.requiereRetorno &&
    pedido.ubicacionRetorno &&
    (!pedido.ubicacionRetorno.calle || !pedido.ubicacionRetorno.localidad)
  ) {
    throw new ApiError("Completá la dirección a la que vuelve el retorno.");
  }
  if (!pedido.descripcion.trim()) {
    throw new ApiError("Contanos qué estás enviando.");
  }
  if (pedido.bultos < 1) throw new ApiError("El envío debe tener al menos un bulto.");
  if (pedido.pesoKg <= 0) throw new ApiError("Indicá el peso aproximado.");
  if (pedido.distanciaKm <= 0) {
    throw new ApiError("Ubicá los dos puntos en el mapa para calcular la distancia.");
  }
  if (!pedido.fechaRetiro) throw new ApiError("Elegí cuándo pasamos a retirar.");
}

export const portalApi = {
  /**
   * Alta de un pedido desde el portal. Entra como `a_confirmar`: el cliente no
   * fija la zona ni el precio — se sugieren, y el operador los revisa antes de
   * que el envío entre al circuito operativo.
   */
  pedir: (clienteId: ID, pedido: PedidoCliente): Promise<Ticket> =>
    ejecutar(() => {
      const { clientes, empleados, tarifas, tiposVehiculo, tickets, agregarTicket } =
        estado();

      const cliente = clientes.find((c) => c.id === clienteId);
      if (!cliente) throw new ApiError("No encontramos tu cuenta.");
      if (!cliente.activo) throw new ApiError("Tu cuenta está inactiva. Escribinos.");

      validar(pedido);

      const zona = zonaSugerida(pedido.origen, pedido.destino);
      const formaPago =
        cliente.condicionPago === "cuenta_corriente"
          ? ("cuenta_corriente" as const)
          : ("efectivo_origen" as const);

      const costo = costoDeEnvio(
        { ...pedido, clienteId, zona },
        { clientes, empleados, tarifas, tiposVehiculo },
      );

      // El crédito se controla en el momento del pedido: después es tarde.
      if (cliente.condicionPago === "cuenta_corriente" && cliente.limiteCredito > 0) {
        const saldo = tickets
          .filter(
            (t) =>
              t.clienteId === clienteId &&
              t.estado !== "cancelado" &&
              t.formaPago === "cuenta_corriente",
          )
          .reduce((total, t) => total + t.costo.total, 0);

        if (saldo + costo.total > cliente.limiteCredito) {
          throw new ApiError(
            "El pedido supera tu límite de cuenta corriente. Escribinos para ampliarlo.",
          );
        }
      }

      return agregarTicket(
        {
          clienteId,
          tipoServicio: pedido.tipoServicio,
          prioridad: pedido.prioridad,
          zona,
          estado: "a_confirmar",
          origen: pedido.origen,
          destino: pedido.destino,
          fechaRetiro: pedido.fechaRetiro,
          bultos: pedido.bultos,
          pesoKg: pedido.pesoKg,
          distanciaKm: pedido.distanciaKm,
          valorDeclarado: pedido.valorDeclarado,
          requiereRetorno: pedido.requiereRetorno,
          ubicacionRetorno: pedido.requiereRetorno
            ? pedido.ubicacionRetorno
            : undefined,
          tipoPaquete: pedido.tipoPaquete,
          descripcion: pedido.descripcion,
          formaPago,
          observaciones: pedido.observaciones,
          costo,
        },
        usuarioActual(),
      );
    }),

  /** El cliente da de baja su propio pedido, mientras nadie lo haya tomado. */
  cancelarPedido: (ticketId: ID, clienteId: ID): Promise<void> =>
    ejecutar(() => {
      const { tickets, parchearTicket } = estado();

      const ticket = tickets.find((t) => t.id === ticketId);
      if (!ticket || ticket.clienteId !== clienteId) {
        throw new ApiError("El envío no existe.");
      }
      if (ticket.estado !== "a_confirmar" && ticket.estado !== "pendiente") {
        throw new ApiError(
          "El envío ya está en curso. Escribinos para darlo de baja.",
        );
      }

      parchearTicket(
        ticketId,
        { estado: "cancelado" },
        {
          estado: "cancelado",
          fecha: new Date().toISOString(),
          usuario: usuarioActual(),
          nota: "Cancelado por el cliente desde el portal.",
        },
      );
    }),

  /** Seguimiento por código, sin ingresar. */
  seguimiento: (codigo: string): Promise<SeguimientoPublico | undefined> =>
    ejecutar(() => {
      const { tickets, clientes } = estado();
      const buscado = normalizarCodigo(codigo);

      const ticket = tickets.find((t) => t.codigoSeguimiento === buscado);
      if (!ticket) return undefined;

      const cliente = clientes.find((c) => c.id === ticket.clienteId);

      return {
        codigo: ticket.codigoSeguimiento,
        numero: ticket.numero,
        estado: ticket.estado,
        remitente: cliente?.nombreFantasia || cliente?.razonSocial || "—",
        descripcion: ticket.descripcion,
        origen: zonaPublica(ticket.origen),
        destino: zonaPublica(ticket.destino),
        fechaRetiro: ticket.fechaRetiro,
        fechaEntregaEstimada: ticket.fechaEntregaEstimada,
        fechaEntregaReal: ticket.fechaEntregaReal,
        eventos: ticket.historial.map((evento) => ({
          estado: evento.estado,
          fecha: evento.fecha,
        })),
        receptorNombre: ticket.receptorNombre,
        motivoNoEntrega: ticket.motivoNoEntrega,
      } satisfies SeguimientoPublico;
    }),
};

/** Envíos del cliente, los vigentes primero y dentro de cada grupo los más nuevos. */
export function enviosDeCliente(tickets: Ticket[], clienteId?: ID): Ticket[] {
  if (!clienteId) return [];
  return tickets
    .filter((t) => t.clienteId === clienteId)
    .sort((a, b) => {
      const vigenteA = ESTADOS_VIGENTES.includes(a.estado) ? 0 : 1;
      const vigenteB = ESTADOS_VIGENTES.includes(b.estado) ? 0 : 1;
      if (vigenteA !== vigenteB) return vigenteA - vigenteB;
      return b.fechaRetiro.localeCompare(a.fechaRetiro);
    });
}
