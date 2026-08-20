import type { ID, Opcion, Ubicacion, Zona } from "./common";
import type { CostoTicket } from "./costo";

export type TipoServicio = "express" | "normal" | "programado" | "encomienda";

export const TIPOS_SERVICIO: Opcion<TipoServicio>[] = [
  { value: "express", label: "Express (2 h)" },
  { value: "normal", label: "Normal (mismo día)" },
  { value: "programado", label: "Programado" },
  { value: "encomienda", label: "Encomienda" },
];

/**
 * Qué se está mandando, en los términos en los que lo piensa el cliente. Existe
 * para no tener que preguntarle un peso que no conoce: cada opción trae el peso
 * con el que se tarifa mientras nadie lo ponga en una balanza.
 */
export type TipoPaquete = "sobre" | "caja_chica" | "caja_grande" | "bulto";

export interface OpcionPaquete extends Opcion<TipoPaquete> {
  /** Ejemplo concreto: es lo que hace que el cliente elija sin dudar. */
  detalle: string;
  pesoKg: number;
}

export const TIPOS_PAQUETE: OpcionPaquete[] = [
  { value: "sobre", label: "Sobre", detalle: "Documentación, llaves", pesoKg: 1 },
  {
    value: "caja_chica",
    label: "Caja chica",
    detalle: "Como una caja de zapatos",
    pesoKg: 5,
  },
  { value: "caja_grande", label: "Caja grande", detalle: "Hasta 15 kg", pesoKg: 15 },
  {
    value: "bulto",
    label: "Bulto pesado",
    detalle: "Hasta 30 kg, va en utilitario",
    pesoKg: 30,
  },
];

export type EstadoTicket =
  | "a_confirmar"
  | "pendiente"
  | "asignado"
  | "retirado"
  | "en_transito"
  | "entregado"
  | "no_entregado"
  | "cancelado";

export const ESTADOS_TICKET: Opcion<EstadoTicket>[] = [
  { value: "a_confirmar", label: "A confirmar" },
  { value: "pendiente", label: "Pendiente" },
  { value: "asignado", label: "Asignado" },
  { value: "retirado", label: "Retirado" },
  { value: "en_transito", label: "En tránsito" },
  { value: "entregado", label: "Entregado" },
  { value: "no_entregado", label: "No entregado" },
  { value: "cancelado", label: "Cancelado" },
];

/** Transiciones válidas del ciclo de vida del envío. */
export const TRANSICIONES_ESTADO: Record<EstadoTicket, EstadoTicket[]> = {
  a_confirmar: ["pendiente", "cancelado"],
  pendiente: ["asignado", "cancelado"],
  asignado: ["retirado", "pendiente", "cancelado"],
  retirado: ["en_transito", "no_entregado", "cancelado"],
  en_transito: ["entregado", "no_entregado"],
  entregado: [],
  no_entregado: ["en_transito", "cancelado"],
  cancelado: [],
};

/** Envíos con trabajo operativo por delante (ya confirmados). */
export const ESTADOS_ABIERTOS: EstadoTicket[] = [
  "pendiente",
  "asignado",
  "retirado",
  "en_transito",
];

/** Lo que el cliente ve como "en curso": incluye lo que todavía no se confirmó. */
export const ESTADOS_VIGENTES: EstadoTicket[] = ["a_confirmar", ...ESTADOS_ABIERTOS];

export type Prioridad = "baja" | "normal" | "alta";

export const PRIORIDADES: Opcion<Prioridad>[] = [
  { value: "baja", label: "Baja" },
  { value: "normal", label: "Normal" },
  { value: "alta", label: "Alta" },
];

export type FormaPago =
  | "cuenta_corriente"
  | "efectivo_origen"
  | "efectivo_destino"
  | "transferencia";

export const FORMAS_PAGO: Opcion<FormaPago>[] = [
  { value: "cuenta_corriente", label: "Cuenta corriente" },
  { value: "efectivo_origen", label: "Efectivo en origen" },
  { value: "efectivo_destino", label: "Efectivo en destino" },
  { value: "transferencia", label: "Transferencia" },
];

/** Cada cambio de estado queda registrado para el seguimiento del envío. */
export interface EventoTicket {
  id: ID;
  estado: EstadoTicket;
  fecha: string;
  usuario: string;
  nota?: string;
}

export interface Ticket {
  id: ID;
  numero: string;
  /**
   * Código público del envío. Con esto se sigue el estado desde `/seguimiento`
   * sin necesidad de ingresar, así que no se deriva del número correlativo.
   */
  codigoSeguimiento: string;
  clienteId: ID;
  tipoServicio: TipoServicio;
  prioridad: Prioridad;
  zona: Zona;
  estado: EstadoTicket;
  origen: Ubicacion;
  destino: Ubicacion;
  fechaRetiro: string;
  fechaEntregaEstimada?: string;
  fechaEntregaReal?: string;
  cadeteId?: ID;
  bultos: number;
  pesoKg: number;
  distanciaKm: number;
  valorDeclarado: number;
  requiereRetorno: boolean;
  /** Dónde vuelve el retorno, cuando no es el domicilio de retiro. */
  ubicacionRetorno?: Ubicacion;
  /** Tamaño que declaró el cliente en el portal; de ahí sale el peso tarifado. */
  tipoPaquete?: TipoPaquete;
  descripcion: string;
  formaPago: FormaPago;
  costo: CostoTicket;
  receptorNombre?: string;
  receptorDni?: string;
  motivoNoEntrega?: string;
  /** Cuándo el cadete dejó de vuelta en el origen lo que tenía que volver. */
  retornoConfirmado?: string;
  observaciones?: string;
  historial: EventoTicket[];
  createdAt: string;
}

/**
 * Hay algo que tiene que volver al origen y todavía no volvió: o el envío se
 * contrató con retorno (documentación firmada, remito conformado) o no se pudo
 * entregar y la mercadería vuelve.
 *
 * Es una tarea pendiente, no un estado del envío: un envío entregado con retorno
 * pendiente sigue estando entregado, y así lo siguen contando las liquidaciones.
 */
export function retornoPendiente(ticket: Ticket): boolean {
  if (ticket.retornoConfirmado) return false;
  if (ticket.estado === "a_confirmar" || ticket.estado === "cancelado") return false;
  return ticket.requiereRetorno || ticket.estado === "no_entregado";
}

/** El retorno vuelve al retiro, salvo que el cliente haya pedido otra dirección. */
export function ubicacionDeRetorno(ticket: Ticket): Ubicacion {
  return ticket.ubicacionRetorno ?? ticket.origen;
}

export type TicketInput = Omit<
  Ticket,
  "id" | "numero" | "codigoSeguimiento" | "historial" | "createdAt"
>;
