"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

/** El código que el cliente le pasa a quien recibe para que siga el envío. */
export function CodigoSeguimiento({ codigo }: { codigo: string }) {
  const [copiado, setCopiado] = useState(false);
  const enlace =
    typeof window === "undefined"
      ? `/seguimiento/${codigo}`
      : `${window.location.origin}/seguimiento/${codigo}`;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        Código de seguimiento
      </p>
      <p className="mt-1 font-mono text-lg font-semibold tracking-wider text-slate-900">
        {codigo}
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Con este código cualquiera puede ver el estado del envío sin ingresar al
        sistema. Compartilo con quien lo recibe.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(enlace);
            setCopiado(true);
            setTimeout(() => setCopiado(false), 2000);
          }}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-slate-100 px-3 text-sm font-medium text-slate-700 hover:bg-slate-200"
        >
          <Icon nombre={copiado ? "check" : "editar"} className="size-4" />
          {copiado ? "Enlace copiado" : "Copiar enlace"}
        </button>
        <a
          href={`/seguimiento/${codigo}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-marca-700 hover:bg-marca-50"
        >
          Ver seguimiento
          <Icon nombre="flecha" className="size-3.5" />
        </a>
      </div>
    </div>
  );
}
