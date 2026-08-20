import type { ID, Opcion, Ubicacion } from "./common";
import type { Prioridad } from "./ticket";

export interface Coordenada {
  lat: number;
  lng: number;
}

/** El retorno lleva al cadete de vuelta al origen del envío. */
export type TipoParada = "retiro" | "entrega" | "retorno";

export const ETIQUETA_PARADA: Record<TipoParada, string> = {
  retiro: "Retiro",
  entrega: "Entrega",
  retorno: "Retorno",
};

/** Un punto que el cadete tiene que visitar: el retiro o la entrega de un envío. */
export interface Parada {
  /** `${ticketId}:${tipo}` — estable entre optimizaciones. */
  id: string;
  ticketId: ID;
  numero: string;
  tipo: TipoParada;
  prioridad: Prioridad;
  ubicacion: Ubicacion;
  coordenada: Coordenada;
  /** Horario comprometido del punto: retiro → `fechaRetiro`, entrega → `fechaEntregaEstimada`. */
  comprometidoEn?: string;
  cliente: string;
  descripcion: string;
  bultos: number;
  pesoKg: number;
}

export interface ParadaRuteada extends Parada {
  /** Posición en la hoja de ruta, arrancando en 1. */
  orden: number;
  distanciaTramoKm: number;
  duracionTramoMin: number;
  distanciaAcumuladaKm: number;
  llegadaEstimada: string;
  /** Minutos por encima del horario comprometido; 0 si llega en hora. */
  demoraMin: number;
}

/** De dónde salen las distancias: del ruteo por calle o de una estimación en línea recta. */
export type MotorRuteo = "osrm" | "estimado";

export interface Recorrido {
  cadeteId: ID;
  inicio: Coordenada;
  paradas: ParadaRuteada[];
  distanciaKm: number;
  duracionMin: number;
  /** Polilínea del trayecto en pares `[lng, lat]` (orden GeoJSON). */
  geometria: [number, number][];
  motor: MotorRuteo;
  horaInicio: string;
  generadoEn: string;
  /** Envíos que quedaron afuera por no tener coordenadas. */
  sinUbicar: string[];
}

export type ModoOptimizacion = "prioridad" | "distancia";

export const MODOS_OPTIMIZACION: Opcion<ModoOptimizacion>[] = [
  { value: "prioridad", label: "Priorizar urgentes" },
  { value: "distancia", label: "Recorrido más corto" },
];

/**
 * Cuánto pesa adelantar una parada según la prioridad del envío.
 * Se usa como multiplicador del horario de llegada: cuanto más alto,
 * más caro es hacer esperar a ese envío.
 */
export const PESO_PRIORIDAD: Record<Prioridad, number> = {
  alta: 4,
  normal: 1.5,
  baja: 1,
};
