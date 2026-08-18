"use client";

import type { ReactNode } from "react";
import { EmptyState } from "./EmptyState";

export interface Columna<T> {
  key: string;
  header: ReactNode;
  className?: string;
  render: (fila: T) => ReactNode;
}

interface Props<T> {
  columnas: Columna<T>[];
  filas: T[];
  onFilaClick?: (fila: T) => void;
  vacio?: { titulo: string; mensaje?: string; accion?: ReactNode };
}

/** Tabla genérica con scroll horizontal y estado vacío. */
export function DataTable<T extends { id: string }>({
  columnas,
  filas,
  onFilaClick,
  vacio,
}: Props<T>) {
  if (!filas.length) {
    return (
      <EmptyState
        titulo={vacio?.titulo ?? "Sin resultados"}
        mensaje={vacio?.mensaje}
        accion={vacio?.accion}
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-max text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/80">
            {columnas.map((columna) => (
              <th
                key={columna.key}
                scope="col"
                className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 ${columna.className ?? ""}`}
              >
                {columna.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {filas.map((fila) => (
            <tr
              key={fila.id}
              onClick={onFilaClick ? () => onFilaClick(fila) : undefined}
              className={`transition-colors hover:bg-slate-50 ${onFilaClick ? "cursor-pointer" : ""}`}
            >
              {columnas.map((columna) => (
                <td
                  key={columna.key}
                  className={`px-4 py-2.5 align-middle text-slate-700 ${columna.className ?? ""}`}
                >
                  {columna.render(fila)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
