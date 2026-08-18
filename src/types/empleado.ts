import type { ID, Opcion, Ubicacion } from "./common";

export type RolEmpleado =
  | "cadete"
  | "administrativo"
  | "supervisor"
  | "deposito";

export const ROLES_EMPLEADO: Opcion<RolEmpleado>[] = [
  { value: "cadete", label: "Cadete" },
  { value: "administrativo", label: "Administrativo" },
  { value: "supervisor", label: "Supervisor" },
  { value: "deposito", label: "Depósito" },
];

export type EstadoEmpleado = "activo" | "licencia" | "inactivo";

export const ESTADOS_EMPLEADO: Opcion<EstadoEmpleado>[] = [
  { value: "activo", label: "Activo" },
  { value: "licencia", label: "De licencia" },
  { value: "inactivo", label: "Inactivo" },
];

export interface Empleado {
  id: ID;
  legajo: string;
  /** Datos personales */
  nombre: string;
  apellido: string;
  dni: string;
  cuil: string;
  fechaNacimiento: string;
  telefono: string;
  email: string;
  direccion: Ubicacion;
  contactoEmergencia: string;
  telefonoEmergencia: string;
  /** Datos laborales */
  rol: RolEmpleado;
  estado: EstadoEmpleado;
  fechaIngreso: string;
  comisionPorcentaje: number;
  /** Vehículo asignado (solo aplica a cadetes) */
  tipoVehiculoId?: ID;
  patente?: string;
  licenciaNumero?: string;
  licenciaVencimiento?: string;
  seguroVencimiento?: string;
  observaciones?: string;
}

export type EmpleadoInput = Omit<Empleado, "id">;

export function nombreCompleto(empleado: Pick<Empleado, "nombre" | "apellido">) {
  return `${empleado.apellido}, ${empleado.nombre}`;
}
