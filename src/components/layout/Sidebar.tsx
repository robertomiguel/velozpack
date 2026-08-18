"use client";

import { usePathname } from "next/navigation";
import { NavItem } from "./NavItem";
import { GRUPOS, NAVEGACION } from "./navegacion";

interface Props {
  abiertoEnMobile: boolean;
  onCerrar: () => void;
}

export function Sidebar({ abiertoEnMobile, onCerrar }: Props) {
  const pathname = usePathname();

  const esActivo = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      {abiertoEnMobile && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={onCerrar}
        />
      )}

      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 transition-transform lg:translate-x-0 ${
          abiertoEnMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-800 px-5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-marca-600 text-sm font-bold text-white">
            VP
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-white">VelozPack</p>
            <p className="text-[11px] text-slate-400">Gestión de cadetería</p>
          </div>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {GRUPOS.map((grupo) => (
            <div key={grupo}>
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {grupo}
              </p>
              <div className="space-y-0.5">
                {NAVEGACION.filter((item) => item.grupo === grupo).map((item) => (
                  <NavItem
                    key={item.href}
                    item={item}
                    activo={esActivo(item.href)}
                    onNavegar={onCerrar}
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-800 px-5 py-4">
          <p className="text-[11px] text-slate-500">
            MVP · datos locales del navegador
          </p>
        </div>
      </aside>
    </>
  );
}
