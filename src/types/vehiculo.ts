import type { ID, Opcion } from "./common";

export type CategoriaVehiculo =
  | "a_pie"
  | "bicicleta"
  | "moto"
  | "auto"
  | "utilitario"
  | "camioneta"
  | "camion";

export const CATEGORIAS_VEHICULO: Opcion<CategoriaVehiculo>[] = [
  { value: "a_pie", label: "A pie" },
  { value: "bicicleta", label: "Bicicleta" },
  { value: "moto", label: "Moto" },
  { value: "auto", label: "Auto" },
  { value: "utilitario", label: "Utilitario" },
  { value: "camioneta", label: "Camioneta" },
  { value: "camion", label: "Camión" },
];

/**
 * Catálogo de tipos de vehículo con el que opera la empresa.
 * Define capacidad y el costo operativo que se usa para estimar el margen del envío.
 */
export interface TipoVehiculo {
  id: ID;
  nombre: string;
  categoria: CategoriaVehiculo;
  capacidadKg: number;
  capacidadM3: number;
  costoPorKm: number;
  requiereLicencia: boolean;
  requierePatente: boolean;
  activo: boolean;
  descripcion?: string;
}

export type TipoVehiculoInput = Omit<TipoVehiculo, "id">;
