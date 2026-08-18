import { ALICUOTA_IVA } from "@/types";
import type {
  CostoTicket,
  Tarifa,
  TipoServicio,
  TipoVehiculo,
  Zona,
} from "@/types";
import { redondear } from "./format";

export interface ParametrosCosto {
  tarifa?: Tarifa;
  distanciaKm: number;
  pesoKg: number;
  valorDeclarado: number;
  requiereRetorno: boolean;
  /** % de descuento comercial del cliente. */
  descuentoPorcentaje: number;
  /** % de comisión del cadete asignado. */
  comisionPorcentaje: number;
  /** Vehículo del cadete, para estimar el costo operativo del envío. */
  vehiculo?: TipoVehiculo;
}

export const COSTO_VACIO: CostoTicket = {
  base: 0,
  adicionalDistancia: 0,
  adicionalPeso: 0,
  seguro: 0,
  retorno: 0,
  descuento: 0,
  subtotal: 0,
  iva: 0,
  total: 0,
  comisionCadete: 0,
  costoOperativo: 0,
  manual: false,
};

/** Busca la tarifa vigente para la combinación servicio + zona. */
export function buscarTarifa(
  tarifas: Tarifa[],
  tipoServicio: TipoServicio,
  zona: Zona,
): Tarifa | undefined {
  return tarifas.find(
    (t) => t.activa && t.tipoServicio === tipoServicio && t.zona === zona,
  );
}

/** Calcula el desglose completo de un envío a partir del tarifario. */
export function calcularCosto(params: ParametrosCosto): CostoTicket {
  const { tarifa } = params;
  if (!tarifa) return { ...COSTO_VACIO };

  const kmExcedentes = Math.max(0, params.distanciaKm - tarifa.kmIncluidos);
  const kgExcedentes = Math.max(0, params.pesoKg - tarifa.kgIncluidos);

  const base = tarifa.precioBase;
  const adicionalDistancia = kmExcedentes * tarifa.precioKmAdicional;
  const adicionalPeso = kgExcedentes * tarifa.precioKgAdicional;
  const seguro = (params.valorDeclarado * tarifa.seguroPorcentaje) / 100;
  const retorno = params.requiereRetorno
    ? ((base + adicionalDistancia) * tarifa.recargoRetornoPorcentaje) / 100
    : 0;

  const bruto = base + adicionalDistancia + adicionalPeso + seguro + retorno;
  const descuento = (bruto * params.descuentoPorcentaje) / 100;
  const subtotal = bruto - descuento;
  const iva = subtotal * ALICUOTA_IVA;

  return {
    tarifaId: tarifa.id,
    base: redondear(base),
    adicionalDistancia: redondear(adicionalDistancia),
    adicionalPeso: redondear(adicionalPeso),
    seguro: redondear(seguro),
    retorno: redondear(retorno),
    descuento: redondear(descuento),
    subtotal: redondear(subtotal),
    iva: redondear(iva),
    total: redondear(subtotal + iva),
    comisionCadete: redondear((subtotal * params.comisionPorcentaje) / 100),
    costoOperativo: redondear(
      params.distanciaKm *
        (params.vehiculo?.costoPorKm ?? 0) *
        (params.requiereRetorno ? 2 : 1),
    ),
    manual: false,
  };
}

/** Margen bruto del envío: lo facturado sin IVA menos comisión y costo de vehículo. */
export function margenTicket(costo: CostoTicket): number {
  return redondear(costo.subtotal - costo.comisionCadete - costo.costoOperativo);
}
