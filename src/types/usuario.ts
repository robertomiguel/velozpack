import type { ID, Opcion } from "./common";

export type RolUsuario = "admin" | "operador" | "cadete" | "cliente";

export const ROLES_USUARIO: Opcion<RolUsuario>[] = [
  { value: "admin", label: "Administrador" },
  { value: "operador", label: "Operador" },
  { value: "cadete", label: "Cadete" },
  { value: "cliente", label: "Cliente" },
];

/** Roles que trabajan dentro del backoffice. */
export const ROLES_BACKOFFICE: RolUsuario[] = ["admin", "operador"];

/** A dónde va cada rol al ingresar. */
export const INICIO_POR_ROL: Record<RolUsuario, string> = {
  admin: "/panel",
  operador: "/panel",
  cadete: "/cadete",
  cliente: "/portal",
};

export interface Usuario {
  id: ID;
  /** Nombre de ingreso. También se puede entrar con el correo. */
  usuario: string;
  email: string;
  nombre: string;
  rol: RolUsuario;
  /**
   * Sin hash, a propósito: la validación corre en el navegador contra datos que
   * el propio navegador guarda, así que cualquier hash acá sería decorativo.
   * Es una simulación para el MVP — no es seguridad. Cuando exista un backend,
   * la contraseña deja de viajar al cliente y esto se reemplaza por un `fetch`.
   */
  clave: string;
  activo: boolean;
  /** Empleado detrás del usuario (admin, operador y cadete). */
  empleadoId?: ID;
  /** Cliente detrás del usuario (rol cliente). */
  clienteId?: ID;
  ultimoIngreso?: string;
}

/** Lo mínimo que la aplicación necesita saber de quién está usando el sistema. */
export interface Sesion {
  usuarioId: ID;
  rol: RolUsuario;
  nombre: string;
  usuario: string;
  email: string;
  empleadoId?: ID;
  clienteId?: ID;
  iniciadaEn: string;
}
