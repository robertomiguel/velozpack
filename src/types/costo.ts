import type { ID, Opcion, Zona } from "./common";
import type { TipoServicio } from "./ticket";

/**
 * Fila del tarifario. La combinación (tipoServicio + zona) determina qué tarifa
 * se aplica a un envío.
 */
export interface Tarifa {
  id: ID;
  nombre: string;
  tipoServicio: TipoServicio;
  zona: Zona;
  precioBase: number;
  kmIncluidos: number;
  precioKmAdicional: number;
  kgIncluidos: number;
  precioKgAdicional: number;
  /** % sobre el valor declarado que se cobra como seguro. */
  seguroPorcentaje: number;
  /** % de recargo cuando el envío requiere retorno al origen. */
  recargoRetornoPorcentaje: number;
  activa: boolean;
}

export type TarifaInput = Omit<Tarifa, "id">;

/** Desglose de costos calculado para un envío. */
export interface CostoTicket {
  tarifaId?: ID;
  base: number;
  adicionalDistancia: number;
  adicionalPeso: number;
  seguro: number;
  retorno: number;
  descuento: number;
  subtotal: number;
  iva: number;
  total: number;
  /** Comisión a pagar al cadete por este envío. */
  comisionCadete: number;
  /** Costo operativo estimado del vehículo (km x costo/km). */
  costoOperativo: number;
  /** Manual = el operador pisó el total calculado. */
  manual: boolean;
}

export const ALICUOTA_IVA = 0.21;

export interface LiquidacionCadete {
  cadeteId: ID;
  cadete: string;
  envios: number;
  entregados: number;
  facturado: number;
  comision: number;
  aRendir: number;
}

export type PeriodoLiquidacion = "mes_actual" | "mes_anterior" | "todo";

export const PERIODOS_LIQUIDACION: Opcion<PeriodoLiquidacion>[] = [
  { value: "mes_actual", label: "Mes actual" },
  { value: "mes_anterior", label: "Mes anterior" },
  { value: "todo", label: "Histórico" },
];
