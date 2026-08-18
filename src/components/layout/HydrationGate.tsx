"use client";

import type { ReactNode } from "react";
import { useHydrated } from "@/store/useHydrated";

/**
 * Retrasa el render de las pantallas hasta que el store se rehidrató desde
 * localStorage, para que el HTML del servidor coincida con el del cliente.
 */
export function HydrationGate({ children }: { children: ReactNode }) {
  const hidratado = useHydrated();

  if (!hidratado) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <span className="size-4 animate-spin rounded-full border-2 border-slate-300 border-t-marca-600" />
          Cargando datos…
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
