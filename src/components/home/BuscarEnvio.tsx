"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Props {
  /** `oscuro` para el hero; `claro` para el cierre sobre fondo blanco. */
  tono?: "oscuro" | "claro";
}

/**
 * Buscador de código en la home. Solo empuja a `/seguimiento/CÓDIGO`: la
 * consulta la resuelve esa pantalla, que es la que ya sabe qué mostrar sin
 * sesión.
 */
export function BuscarEnvio({ tono = "oscuro" }: Props) {
  const router = useRouter();
  const [codigo, setCodigo] = useState("");

  const oscuro = tono === "oscuro";

  return (
    <form
      onSubmit={(evento) => {
        evento.preventDefault();
        const limpio = codigo.trim();
        if (limpio) router.push(`/seguimiento/${encodeURIComponent(limpio)}`);
      }}
      className={`flex items-center gap-1.5 rounded-full p-1.5 pl-4 ring-1 ring-inset ${
        oscuro
          ? "bg-white/5 ring-white/15 focus-within:ring-marca-400"
          : "bg-white ring-slate-300 focus-within:ring-marca-500"
      }`}
    >
      <label htmlFor="codigo-envio" className="sr-only">
        Código de seguimiento
      </label>
      <input
        id="codigo-envio"
        value={codigo}
        onChange={(evento) => setCodigo(evento.target.value)}
        placeholder="VP-XXXXXXXX"
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
        className={`min-w-0 flex-1 bg-transparent font-mono text-sm uppercase outline-none ${
          oscuro
            ? "text-white placeholder:text-slate-500"
            : "text-slate-900 placeholder:text-slate-400"
        }`}
      />
      <button
        type="submit"
        className="shrink-0 rounded-full bg-marca-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-marca-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-400"
      >
        Seguir
      </button>
    </form>
  );
}
