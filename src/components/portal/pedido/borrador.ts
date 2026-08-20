import { formatFecha, formatHora } from "@/lib/format";
import { TIPOS_PAQUETE, UBICACION_VACIA } from "@/types";
import type { Prioridad, TipoPaquete, TipoServicio, Ubicacion } from "@/types";

/**
 * Lo que el cliente va armando en el portal. No es el envío: de acá salen —
 * calculados, no preguntados — el peso, la prioridad, el horario de retiro y la
 * descripción. Cada campo que el cliente no tiene que completar es un campo
 * menos entre el pedido y el cadete.
 */
export interface BorradorPedido {
  origen: Ubicacion;
  destino: Ubicacion;
  requiereRetorno: boolean;
  /** El retorno vuelve a otra dirección, no al domicilio de retiro. */
  retornoAparte: boolean;
  ubicacionRetorno: Ubicacion;
  tipoPaquete: TipoPaquete;
  bultos: number;
  /** Qué va adentro, en las palabras del cliente. Opcional. */
  contenido: string;
  valorDeclarado: number;
  tipoServicio: TipoServicio;
  /** Solo se usa con el servicio programado: el resto sale del reloj. */
  fechaProgramada: string;
  observaciones: string;
}

interface PlazoServicio {
  value: TipoServicio;
  label: string;
  /** La promesa, en una línea, tal como se le dice al cliente. */
  promesa: string;
  /** Minutos desde ahora hasta que pasa el cadete. */
  minutosHastaRetiro: number;
  /** Minutos de retiro a entrega, para estimar la llegada. */
  minutosDeViaje: number;
  prioridad: Prioridad;
}

/**
 * Los cuatro servicios, ordenados de más rápido a más barato. El horario de
 * retiro sale de acá: el cliente elige una promesa, no una hora.
 */
export const SERVICIOS: PlazoServicio[] = [
  {
    value: "express",
    label: "Express",
    promesa: "Salimos ya y entregamos en 2 h",
    minutosHastaRetiro: 30,
    minutosDeViaje: 120,
    prioridad: "alta",
  },
  {
    value: "normal",
    label: "En el día",
    promesa: "Retiramos hoy y entregamos hoy",
    minutosHastaRetiro: 120,
    minutosDeViaje: 300,
    prioridad: "normal",
  },
  {
    value: "programado",
    label: "Programado",
    promesa: "Elegís el día y la hora del retiro",
    minutosHastaRetiro: 0,
    minutosDeViaje: 240,
    prioridad: "normal",
  },
  {
    value: "encomienda",
    label: "Encomienda",
    promesa: "Lo más económico, en 24 a 48 h",
    minutosHastaRetiro: 0,
    minutosDeViaje: 1440,
    prioridad: "baja",
  },
];

export function servicioDe(tipoServicio: TipoServicio): PlazoServicio {
  return SERVICIOS.find((s) => s.value === tipoServicio) ?? SERVICIOS[1];
}

export function paqueteDe(tipoPaquete: TipoPaquete) {
  return TIPOS_PAQUETE.find((p) => p.value === tipoPaquete) ?? TIPOS_PAQUETE[0];
}

/** Mañana a las 9, que es cuando sale la primera vuelta de encomiendas. */
function manana(ahora: Date): Date {
  const fecha = new Date(ahora);
  fecha.setDate(fecha.getDate() + 1);
  fecha.setHours(9, 0, 0, 0);
  return fecha;
}

export function borradorInicial(origen: Ubicacion): BorradorPedido {
  return {
    origen,
    destino: { ...UBICACION_VACIA },
    requiereRetorno: false,
    retornoAparte: false,
    ubicacionRetorno: { ...UBICACION_VACIA },
    tipoPaquete: "caja_chica",
    bultos: 1,
    contenido: "",
    valorDeclarado: 0,
    tipoServicio: "normal",
    fechaProgramada: "",
    observaciones: "",
  };
}

/** Peso con el que se tarifa: el del tamaño elegido, por la cantidad de bultos. */
export function pesoDe(borrador: BorradorPedido): number {
  return paqueteDe(borrador.tipoPaquete).pesoKg * Math.max(1, borrador.bultos);
}

/** Lo que va a leer el cadete en la pantalla del envío. */
export function descripcionDe(borrador: BorradorPedido): string {
  const paquete = paqueteDe(borrador.tipoPaquete);
  const contenido = borrador.contenido.trim();
  const cantidad = borrador.bultos > 1 ? `${borrador.bultos} × ` : "";
  return contenido
    ? `${cantidad}${paquete.label}: ${contenido}`
    : `${cantidad}${paquete.label}`;
}

export function fechaRetiroDe(borrador: BorradorPedido, ahora = new Date()): string {
  const servicio = servicioDe(borrador.tipoServicio);

  if (servicio.value === "programado") return borrador.fechaProgramada;
  if (servicio.value === "encomienda") return manana(ahora).toISOString();

  const fecha = new Date(ahora);
  fecha.setMinutes(fecha.getMinutes() + servicio.minutosHastaRetiro, 0, 0);
  return fecha.toISOString();
}

/** Estimación de llegada para mostrarle al cliente; el operador la confirma. */
export function entregaEstimadaDe(borrador: BorradorPedido, ahora = new Date()): string {
  const retiro = fechaRetiroDe(borrador, ahora);
  if (!retiro) return "";
  const fecha = new Date(retiro);
  fecha.setMinutes(fecha.getMinutes() + servicioDe(borrador.tipoServicio).minutosDeViaje);
  return fecha.toISOString();
}

/**
 * Cuándo pasa el cadete, dicho como lo diría alguien por teléfono. Sin esto una
 * encomienda muestra "09:00" y el cliente entiende que pasamos hoy.
 */
export function textoRetiro(iso: string): string {
  if (!iso) return "";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";

  const hoy = new Date();
  const manana = new Date(hoy);
  manana.setDate(hoy.getDate() + 1);

  if (fecha.toDateString() === hoy.toDateString()) return `hoy ${formatHora(iso)}`;
  if (fecha.toDateString() === manana.toDateString()) {
    return `mañana ${formatHora(iso)}`;
  }
  return `el ${formatFecha(iso)} a las ${formatHora(iso)}`;
}

/** El punto al que vuelve el retorno, o `undefined` si vuelve al retiro. */
export function retornoDe(borrador: BorradorPedido): Ubicacion | undefined {
  if (!borrador.requiereRetorno || !borrador.retornoAparte) return undefined;
  return borrador.ubicacionRetorno;
}
