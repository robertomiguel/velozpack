import { INICIO_POR_ROL } from "@/types";
import type { Sesion } from "@/types";
import { ApiError, ejecutar, estado } from "./client";

/**
 * Autenticación simulada: valida contra los usuarios del store.
 *
 * No es seguridad — los datos viven en el navegador de quien usa la aplicación.
 * Sirve para separar roles y probar los circuitos; cuando exista un backend, el
 * cuerpo de estas funciones se reemplaza por un `fetch` y la sesión pasa a ser
 * una cookie httpOnly.
 */
export const authApi = {
  /** `identificacion` es el nombre de ingreso o el correo, indistinto. */
  ingresar: (identificacion: string, clave: string): Promise<Sesion> =>
    ejecutar(() => {
      const { usuarios, empleados, clientes, abrirSesion, marcarIngreso } = estado();

      const buscado = identificacion.trim().toLowerCase();
      if (!buscado || !clave) throw new ApiError("Completá el usuario y la contraseña.");

      const usuario = usuarios.find(
        (u) => u.usuario.toLowerCase() === buscado || u.email.toLowerCase() === buscado,
      );
      if (!usuario || usuario.clave !== clave) {
        throw new ApiError("Usuario o contraseña incorrectos.");
      }
      if (!usuario.activo) throw new ApiError("El usuario está deshabilitado.");

      if (usuario.empleadoId) {
        const empleado = empleados.find((e) => e.id === usuario.empleadoId);
        if (!empleado) throw new ApiError("El usuario no tiene un empleado asociado.");
        if (empleado.estado !== "activo") {
          throw new ApiError(`${empleado.nombre} no está activo como empleado.`);
        }
      }
      if (usuario.clienteId) {
        const cliente = clientes.find((c) => c.id === usuario.clienteId);
        if (!cliente) throw new ApiError("El usuario no tiene un cliente asociado.");
        if (!cliente.activo) throw new ApiError("La cuenta del cliente está inactiva.");
      }

      const ahora = new Date().toISOString();
      const sesion: Sesion = {
        usuarioId: usuario.id,
        rol: usuario.rol,
        nombre: usuario.nombre,
        usuario: usuario.usuario,
        email: usuario.email,
        empleadoId: usuario.empleadoId,
        clienteId: usuario.clienteId,
        iniciadaEn: ahora,
      };

      abrirSesion(sesion);
      marcarIngreso(usuario.id, ahora);
      return sesion;
    }),

  salir: (): Promise<void> => ejecutar(() => estado().cerrarSesion()),
};

/** Pantalla de inicio del rol que tiene la sesión abierta. */
export function inicioDeSesion(sesion: Sesion | null): string {
  return sesion ? INICIO_POR_ROL[sesion.rol] : "/ingresar";
}
