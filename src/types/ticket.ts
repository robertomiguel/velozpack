import type { ID, Opcion, Ubicacion, Zona } from "./common";
import type { CostoTicket } from "./costo";

export type TipoServicio = "express" | "normal" | "programado" | "encomienda";

export const TIPOS_SERVICIO: Opcion<TipoServicio>[] = [
  { value: "express", label: "Express (2 h)" },
  { value: "normal", label: "Normal (mismo día)" },
  { value: "programado", label: "Programado" },
  { value: "encomienda", label: "Encomienda" },
];

export type EstadoTicket =
  | "pendiente"
  | "asignado"
  | "retirado"
  | "en_transito"
  | "entregado"
  | "no_entregado"
  | "cancelado";

export const ESTADOS_TICKET: Opcion<EstadoTicket>[] = [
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
  pendiente: ["asignado", "cancelado"],
  asignado: ["retirado", "pendiente", "cancelado"],
  retirado: ["en_transito", "no_entregado", "cancelado"],
  en_transito: ["entregado", "no_entregado"],
  entregado: [],
  no_entregado: ["en_transito", "cancelado"],
  cancelado: [],
};

export const ESTADOS_ABIERTOS: EstadoTicket[] = [
  "pendiente",
  "asignado",
  "retirado",
  "en_transito",
];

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
  descripcion: string;
  formaPago: FormaPago;
  costo: CostoTicket;
  receptorNombre?: string;
  receptorDni?: string;
  motivoNoEntrega?: string;
  observaciones?: string;
  historial: EventoTicket[];
  createdAt: string;
}

export type TicketInput = Omit<Ticket, "id" | "numero" | "historial" | "createdAt">;
