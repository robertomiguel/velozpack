import type { ReactNode } from "react";

export type ColorBadge =
  | "gris"
  | "azul"
  | "verde"
  | "ambar"
  | "rojo"
  | "violeta"
  | "cian"
  | "marca";

const COLORES: Record<ColorBadge, string> = {
  gris: "bg-slate-100 text-slate-600 ring-slate-200",
  azul: "bg-blue-50 text-blue-700 ring-blue-200",
  verde: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  ambar: "bg-amber-50 text-amber-700 ring-amber-200",
  rojo: "bg-red-50 text-red-700 ring-red-200",
  violeta: "bg-violet-50 text-violet-700 ring-violet-200",
  cian: "bg-cyan-50 text-cyan-700 ring-cyan-200",
  marca: "bg-marca-50 text-marca-700 ring-marca-200",
};

interface Props {
  color?: ColorBadge;
  children: ReactNode;
  className?: string;
}

export function Badge({ color = "gris", children, className = "" }: Props) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${COLORES[color]} ${className}`}
    >
      {children}
    </span>
  );
}
