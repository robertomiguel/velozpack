import type { ReactNode } from "react";

interface Props {
  etiqueta: string;
  valor: string;
  detalle?: string;
  icono?: ReactNode;
  acento?: "marca" | "verde" | "azul" | "rojo" | "slate";
}

const ACENTOS = {
  marca: "bg-marca-50 text-marca-600",
  verde: "bg-emerald-50 text-emerald-600",
  azul: "bg-blue-50 text-blue-600",
  rojo: "bg-red-50 text-red-600",
  slate: "bg-slate-100 text-slate-600",
};

export function StatCard({
  etiqueta,
  valor,
  detalle,
  icono,
  acento = "slate",
}: Props) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {etiqueta}
        </p>
        {icono && (
          <span
            className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${ACENTOS[acento]}`}
          >
            {icono}
          </span>
        )}
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
        {valor}
      </p>
      {detalle && <p className="mt-1 text-xs text-slate-500">{detalle}</p>}
    </div>
  );
}
