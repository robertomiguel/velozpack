"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authApi } from "@/api";
import { useAppStore } from "@/store/useAppStore";

interface Props {
  className?: string;
  children?: React.ReactNode;
}

/** Cierra la sesión y vuelve a la pantalla de ingreso. */
export function BotonSalir({ className = "", children = "Salir" }: Props) {
  const router = useRouter();
  const notificar = useAppStore((state) => state.notificar);
  const [saliendo, setSaliendo] = useState(false);

  return (
    <button
      type="button"
      disabled={saliendo}
      onClick={async () => {
        setSaliendo(true);
        await authApi.salir();
        notificar("Sesión cerrada.", "info");
        router.replace("/ingresar");
      }}
      className={className}
    >
      {children}
    </button>
  );
}
