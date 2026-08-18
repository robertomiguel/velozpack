"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import type { TipoToast } from "@/store/slices/uiSlice";

const ESTILOS: Record<TipoToast, string> = {
  exito: "border-emerald-200 bg-emerald-50 text-emerald-800",
  error: "border-red-200 bg-red-50 text-red-800",
  info: "border-slate-200 bg-white text-slate-700",
};

export function Toaster() {
  const toasts = useAppStore((state) => state.toasts);
  const descartarToast = useAppStore((state) => state.descartarToast);

  useEffect(() => {
    if (!toasts.length) return;
    const temporizadores = toasts.map((toast) =>
      setTimeout(() => descartarToast(toast.id), 4000),
    );
    return () => temporizadores.forEach(clearTimeout);
  }, [toasts, descartarToast]);

  if (!toasts.length) return null;

  return (
    <div className="no-print pointer-events-none fixed bottom-4 right-4 z-[60] flex w-80 flex-col gap-2">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          type="button"
          onClick={() => descartarToast(toast.id)}
          className={`pointer-events-auto rounded-lg border px-4 py-3 text-left text-sm shadow-lg ${ESTILOS[toast.tipo]}`}
        >
          {toast.mensaje}
        </button>
      ))}
    </div>
  );
}
