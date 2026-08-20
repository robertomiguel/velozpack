"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BotonSalir } from "@/components/auth/BotonSalir";
import { Icon } from "@/components/ui/Icon";
import type { NombreIcono } from "@/components/ui/Icon";
import { iniciales } from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";

export interface ItemMovil {
  href: string;
  label: string;
  icono: NombreIcono;
}

interface Props {
  titulo: string;
  items?: ItemMovil[];
  /** El portal del cliente respira más que la pantalla del cadete. */
  ancho?: "compacto" | "amplio";
  children: ReactNode;
}

const ANCHOS = { compacto: "max-w-xl", amplio: "max-w-3xl" };

/**
 * Marco de las aplicaciones de cadete y de cliente. Pensado para el teléfono:
 * barra fija arriba, navegación con el pulgar abajo, contenido a todo el ancho
 * y respeto por las áreas seguras del dispositivo. En pantallas grandes el
 * contenido se centra en vez de estirarse.
 */
export function ShellMovil({ titulo, items = [], ancho = "compacto", children }: Props) {
  const pathname = usePathname();
  const sesion = useAppStore((state) => state.sesion);
  const conNavegacion = items.length > 1;

  // Gana la coincidencia más específica: en /portal/pedir no se enciende también /portal.
  const activo = items
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)
    .at(0)?.href;

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white pt-[env(safe-area-inset-top)]">
        <div
          className={`mx-auto flex h-14 w-full items-center gap-2.5 px-4 ${ANCHOS[ancho]}`}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-marca-600 text-xs font-bold text-white">
            VP
          </span>
          <p className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-900">
            {titulo}
          </p>

          {sesion && (
            <span
              title={sesion.nombre}
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[11px] font-semibold text-white"
            >
              {iniciales(sesion.nombre)}
            </span>
          )}
          <BotonSalir className="-mr-1 shrink-0 rounded-lg px-2 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 active:bg-slate-200">
            Salir
          </BotonSalir>
        </div>
      </header>

      <main
        className={`mx-auto w-full flex-1 px-4 py-4 ${ANCHOS[ancho]} ${
          conNavegacion ? "pb-24" : "pb-8"
        }`}
      >
        {children}
      </main>

      {conNavegacion && (
        <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
          <div className={`mx-auto flex w-full ${ANCHOS[ancho]}`}>
            {items.map((item) => {
              const encendido = item.href === activo;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={encendido ? "page" : undefined}
                  className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                    encendido
                      ? "text-marca-600"
                      : "text-slate-500 hover:text-slate-700 active:bg-slate-50"
                  }`}
                >
                  <Icon nombre={item.icono} className="size-5" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
