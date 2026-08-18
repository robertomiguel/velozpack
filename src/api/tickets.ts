import { costoDeEnvio } from "@/lib/costoTicket";
import type { DatosTarifables } from "@/lib/costoTicket";
import { buscarTarifa } from "@/lib/tarifas";
import { TRANSICIONES_ESTADO } from "@/types";
import type {
  EstadoTicket,
  FormaPago,
  ID,
  Prioridad,
  Ticket,
  TicketInput,
  Ubicacion,
} from "@/types";
import { ApiError, ejecutar, estado } from "./client";

/** Lo que carga el operador en el formulario de alta/edición del envío. */
export interface BorradorTicket extends DatosTarifables {
  prioridad: Prioridad;
  origen: Ubicacion;
  destino: Ubicacion;
  fechaRetiro: string;
  fechaEntregaEstimada?: string;
  bultos: number;
  descripcion: string;
  formaPago: FormaPago;
  observaciones?: string;
}

export interface DatosCambioEstado {
  nota?: string;
  receptorNombre?: string;
  receptorDni?: string;
  motivoNoEntrega?: string;
}

function validar(borrador: BorradorTicket) {
  const { clientes, empleados, tiposVehiculo, tarifas } = estado();

  const cliente = clientes.find((c) => c.id === borrador.clienteId);
  if (!cliente) throw new ApiError("Seleccioná un cliente.");
  if (!cliente.activo) throw new ApiError(`El cliente ${cliente.razonSocial} está inactivo.`);

  if (!borrador.origen.calle || !borrador.origen.localidad) {
    throw new ApiError("Completá la dirección de retiro.");
  }
  if (!borrador.destino.calle || !borrador.destino.localidad) {
    throw new ApiError("Completá la dirección de entrega.");
  }
  if (borrador.bultos < 1) throw new ApiError("El envío debe tener al menos un bulto.");
  if (borrador.distanciaKm <= 0) throw new ApiError("Ingresá la distancia estimada en km.");

  if (!buscarTarifa(tarifas, borrador.tipoServicio, borrador.zona)) {
    throw new ApiError(
      "No hay tarifa activa para esa combinación de servicio y zona. Cargala en Costos.",
    );
  }

  if (borrador.cadeteId) {
    const cadete = empleados.find((e) => e.id === borrador.cadeteId);
    if (!cadete) throw new ApiError("El cadete seleccionado no existe.");
    if (cadete.estado !== "activo") {
      throw new ApiError(`${cadete.nombre} ${cadete.apellido} no está activo.`);
    }
    const vehiculo = tiposVehiculo.find((v) => v.id === cadete.tipoVehiculoId);
    if (vehiculo && borrador.pesoKg > vehiculo.capacidadKg) {
      throw new ApiError(
        `El peso (${borrador.pesoKg} kg) supera la capacidad de ${vehiculo.nombre} (${vehiculo.capacidadKg} kg).`,
      );
    }
  }
}

function armarInput(borrador: BorradorTicket, estadoTicket: EstadoTicket): TicketInput {
  const { clientes, empleados, tarifas, tiposVehiculo } = estado();
  return {
    clienteId: borrador.clienteId,
    tipoServicio: borrador.tipoServicio,
    prioridad: borrador.prioridad,
    zona: borrador.zona,
    estado: estadoTicket,
    origen: borrador.origen,
    destino: borrador.destino,
    fechaRetiro: borrador.fechaRetiro,
    fechaEntregaEstimada: borrador.fechaEntregaEstimada,
    cadeteId: borrador.cadeteId,
    bultos: borrador.bultos,
    pesoKg: borrador.pesoKg,
    distanciaKm: borrador.distanciaKm,
    valorDeclarado: borrador.valorDeclarado,
    requiereRetorno: borrador.requiereRetorno,
    descripcion: borrador.descripcion,
    formaPago: borrador.formaPago,
    observaciones: borrador.observaciones,
    costo: costoDeEnvio(borrador, { clientes, empleados, tarifas, tiposVehiculo }),
  };
}

export const ticketsApi = {
  listar: () => ejecutar(() => estado().tickets),

  obtener: (id: ID) =>
    ejecutar(() => {
      const ticket = estado().tickets.find((t) => t.id === id);
      if (!ticket) throw new ApiError("El envío no existe.");
      return ticket;
    }),

  crear: (borrador: BorradorTicket): Promise<Ticket> =>
    ejecutar(() => {
      validar(borrador);
      const { agregarTicket, usuarioActual } = estado();
      const inicial: EstadoTicket = borrador.cadeteId ? "asignado" : "pendiente";
      return agregarTicket(armarInput(borrador, inicial), usuarioActual);
    }),

  actualizar: (id: ID, borrador: BorradorTicket): Promise<void> =>
    ejecutar(() => {
      validar(borrador);
      const { tickets, actualizarTicket } = estado();
      const actual = tickets.find((t) => t.id === id);
      if (!actual) throw new ApiError("El envío no existe.");
      if (actual.estado === "entregado" || actual.estado === "cancelado") {
        throw new ApiError("No se puede editar un envío entregado o cancelado.");
      }
      actualizarTicket(id, armarInput(borrador, actual.estado));
    }),

  asignarCadete: (id: ID, cadeteId: ID, nota?: string): Promise<void> =>
    ejecutar(() => {
      const {
        tickets,
        empleados,
        clientes,
        tarifas,
        tiposVehiculo,
        parchearTicket,
        usuarioActual,
      } = estado();

      const ticket = tickets.find((t) => t.id === id);
      if (!ticket) throw new ApiError("El envío no existe.");
      if (ticket.estado === "entregado" || ticket.estado === "cancelado") {
        throw new ApiError("El envío ya está cerrado.");
      }

      const cadete = empleados.find((e) => e.id === cadeteId);
      if (!cadete || cadete.rol !== "cadete") throw new ApiError("Seleccioná un cadete válido.");
      if (cadete.estado !== "activo") throw new ApiError("El cadete no está activo.");

      const vehiculo = tiposVehiculo.find((v) => v.id === cadete.tipoVehiculoId);
      if (vehiculo && ticket.pesoKg > vehiculo.capacidadKg) {
        throw new ApiError(
          `El peso supera la capacidad de ${vehiculo.nombre} (${vehiculo.capacidadKg} kg).`,
        );
      }

      // Cambia el cadete ⇒ cambian comisión y costo operativo del envío.
      const costo = costoDeEnvio(
        { ...ticket, cadeteId, totalManual: ticket.costo.manual ? ticket.costo.total : undefined },
        { clientes, empleados, tarifas, tiposVehiculo },
      );

      parchearTicket(
        id,
        {
          cadeteId,
          costo,
          estado: ticket.estado === "pendiente" ? "asignado" : ticket.estado,
        },
        {
          estado: ticket.estado === "pendiente" ? "asignado" : ticket.estado,
          fecha: new Date().toISOString(),
          usuario: usuarioActual,
          nota: nota || `Asignado a ${cadete.apellido}, ${cadete.nombre}`,
        },
      );
    }),

  cambiarEstado: (
    id: ID,
    nuevoEstado: EstadoTicket,
    datos: DatosCambioEstado = {},
  ): Promise<void> =>
    ejecutar(() => {
      const { tickets, parchearTicket, usuarioActual } = estado();
      const ticket = tickets.find((t) => t.id === id);
      if (!ticket) throw new ApiError("El envío no existe.");

      if (!TRANSICIONES_ESTADO[ticket.estado].includes(nuevoEstado)) {
        throw new ApiError(
          `No se puede pasar de "${ticket.estado}" a "${nuevoEstado}".`,
        );
      }
      if (nuevoEstado === "asignado" && !ticket.cadeteId) {
        throw new ApiError("Asigná un cadete antes de avanzar el envío.");
      }
      if (nuevoEstado === "entregado" && !datos.receptorNombre?.trim()) {
        throw new ApiError("Indicá quién recibió el envío.");
      }
      if (nuevoEstado === "no_entregado" && !datos.motivoNoEntrega?.trim()) {
        throw new ApiError("Indicá el motivo de la no entrega.");
      }

      const ahora = new Date().toISOString();
      parchearTicket(
        id,
        {
          estado: nuevoEstado,
          fechaEntregaReal: nuevoEstado === "entregado" ? ahora : ticket.fechaEntregaReal,
          receptorNombre: datos.receptorNombre ?? ticket.receptorNombre,
          receptorDni: datos.receptorDni ?? ticket.receptorDni,
          motivoNoEntrega: datos.motivoNoEntrega ?? ticket.motivoNoEntrega,
        },
        { estado: nuevoEstado, fecha: ahora, usuario: usuarioActual, nota: datos.nota },
      );
    }),

  eliminar: (id: ID): Promise<void> =>
    ejecutar(() => {
      const { tickets, eliminarTicket } = estado();
      const ticket = tickets.find((t) => t.id === id);
      if (!ticket) throw new ApiError("El envío no existe.");
      if (ticket.estado !== "pendiente" && ticket.estado !== "cancelado") {
        throw new ApiError("Solo se pueden eliminar envíos pendientes o cancelados.");
      }
      eliminarTicket(id);
    }),
};
