"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { inicioDeSesion } from "@/api";
import { useAppStore } from "@/store/useAppStore";
import type { RolUsuario } from "@/types";

interface Props {
  roles: RolUsuario[];
  children: ReactNode;
}

/**
 * Deja pasar solo a los roles indicados. Sin sesión manda a ingresar; con la
 * sesión equivocada, al inicio que le corresponde a ese rol.
 *
 * Es un guard de navegación, no un control de acceso: con los datos en el
 * navegador no hay secreto que proteger. El día que haya backend, el corte real
 * pasa a estar en el servidor y esto queda solo como comodidad de la interfaz.
 */
export function GuardRol({ roles, children }: Props) {
  const router = useRouter();
  const sesion = useAppStore((state) => state.sesion);
  const permitido = !!sesion && roles.includes(sesion.rol);

  useEffect(() => {
    if (permitido) return;
    router.replace(sesion ? inicioDeSesion(sesion) : "/ingresar");
  }, [permitido, sesion, router]);

  if (!permitido) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <p className="text-sm text-slate-500">Redirigiendo…</p>
      </div>
    );
  }

  return <>{children}</>;
}
