import type { ReactNode } from "react";

interface Props {
  titulo?: string;
  descripcion?: string;
  acciones?: ReactNode;
  children: ReactNode;
  className?: string;
  sinPadding?: boolean;
}

export function Card({
  titulo,
  descripcion,
  acciones,
  children,
  className = "",
  sinPadding = false,
}: Props) {
  return (
    <section
      className={`rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}
    >
      {(titulo || acciones) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
          <div>
            {titulo && (
              <h2 className="text-sm font-semibold text-slate-900">{titulo}</h2>
            )}
            {descripcion && (
              <p className="mt-0.5 text-xs text-slate-500">{descripcion}</p>
            )}
          </div>
          {acciones && <div className="flex items-center gap-2">{acciones}</div>}
        </header>
      )}
      <div className={sinPadding ? "" : "p-5"}>{children}</div>
    </section>
  );
}
