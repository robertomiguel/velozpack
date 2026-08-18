import type {
  Cliente,
  CostoTicket,
  Empleado,
  ID,
  Tarifa,
  TipoServicio,
  TipoVehiculo,
  Zona,
} from "@/types";
import { redondear } from "./format";
import { ALICUOTA_IVA } from "@/types";
import { buscarTarifa, calcularCosto } from "./tarifas";

/** Catálogos necesarios para tarifar un envío. */
export interface CatalogosCosto {
  clientes: Cliente[];
  empleados: Empleado[];
  tarifas: Tarifa[];
  tiposVehiculo: TipoVehiculo[];
}

/** Datos mínimos del envío que impactan en el precio. */
export interface DatosTarifables {
  clienteId: ID;
  cadeteId?: ID;
  tipoServicio: TipoServicio;
  zona: Zona;
  distanciaKm: number;
  pesoKg: number;
  valorDeclarado: number;
  requiereRetorno: boolean;
  /** Total final pisado a mano por el operador (opcional). */
  totalManual?: number;
}

/** Calcula el costo de un envío combinando tarifario, cliente y cadete. */
export function costoDeEnvio(
  datos: DatosTarifables,
  catalogos: CatalogosCosto,
): CostoTicket {
  const cliente = catalogos.clientes.find((c) => c.id === datos.clienteId);
  const cadete = catalogos.empleados.find((e) => e.id === datos.cadeteId);
  const vehiculo = catalogos.tiposVehiculo.find(
    (v) => v.id === cadete?.tipoVehiculoId,
  );
  const tarifa = buscarTarifa(catalogos.tarifas, datos.tipoServicio, datos.zona);

  const costo = calcularCosto({
    tarifa,
    distanciaKm: datos.distanciaKm,
    pesoKg: datos.pesoKg,
    valorDeclarado: datos.valorDeclarado,
    requiereRetorno: datos.requiereRetorno,
    descuentoPorcentaje: cliente?.descuentoPorcentaje ?? 0,
    comisionPorcentaje: cadete?.comisionPorcentaje ?? 0,
    vehiculo,
  });

  if (datos.totalManual === undefined || datos.totalManual <= 0) return costo;

  // El operador fija el total: se recalcula hacia atrás el neto, el IVA y la comisión.
  const subtotal = redondear(datos.totalManual / (1 + ALICUOTA_IVA));
  return {
    ...costo,
    subtotal,
    iva: redondear(datos.totalManual - subtotal),
    total: redondear(datos.totalManual),
    comisionCadete: redondear(
      (subtotal * (cadete?.comisionPorcentaje ?? 0)) / 100,
    ),
    manual: true,
  };
}
