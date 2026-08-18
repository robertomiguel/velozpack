import type { ReactNode } from "react";

interface Props {
  label: string;
  htmlFor?: string;
  ayuda?: string;
  requerido?: boolean;
  className?: string;
  children: ReactNode;
}

/** Etiqueta + control + texto de ayuda, para mantener los formularios parejos. */
export function Field({
  label,
  htmlFor,
  ayuda,
  requerido = false,
  className = "",
  children,
}: Props) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="mb-1 block text-xs font-medium text-slate-600"
      >
        {label}
        {requerido && <span className="ml-0.5 text-marca-600">*</span>}
      </label>
      {children}
      {ayuda && <p className="mt-1 text-xs text-slate-400">{ayuda}</p>}
    </div>
  );
}
