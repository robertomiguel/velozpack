import type { ID, Opcion, Ubicacion } from "./common";

export type TipoCliente = "empresa" | "particular";

export const TIPOS_CLIENTE: Opcion<TipoCliente>[] = [
  { value: "empresa", label: "Empresa" },
  { value: "particular", label: "Particular" },
];

export type CondicionIVA =
  | "responsable_inscripto"
  | "monotributo"
  | "exento"
  | "consumidor_final";

export const CONDICIONES_IVA: Opcion<CondicionIVA>[] = [
  { value: "responsable_inscripto", label: "Responsable inscripto" },
  { value: "monotributo", label: "Monotributo" },
  { value: "exento", label: "Exento" },
  { value: "consumidor_final", label: "Consumidor final" },
];

export type CondicionPago = "cuenta_corriente" | "contado";

export const CONDICIONES_PAGO: Opcion<CondicionPago>[] = [
  { value: "cuenta_corriente", label: "Cuenta corriente" },
  { value: "contado", label: "Contado" },
];

export interface Cliente {
  id: ID;
  codigo: string;
  razonSocial: string;
  nombreFantasia?: string;
  tipo: TipoCliente;
  cuit: string;
  condicionIva: CondicionIVA;
  contacto: string;
  telefono: string;
  email: string;
  direccion: Ubicacion;
  condicionPago: CondicionPago;
  /** Descuento comercial aplicado sobre el subtotal de cada envío. */
  descuentoPorcentaje: number;
  limiteCredito: number;
  activo: boolean;
  fechaAlta: string;
  observaciones?: string;
}

export type ClienteInput = Omit<Cliente, "id">;
