"use client";

import { useRouter } from "next/navigation";
import { BotonSalir } from "@/components/auth/BotonSalir";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { iniciales } from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";
import { ROLES_USUARIO } from "@/types";

interface Props {
  onAbrirMenu: () => void;
}

export function Topbar({ onAbrirMenu }: Props) {
  const router = useRouter();
  const sesion = useAppStore((state) => state.sesion);
  const restaurarDemo = useAppStore((state) => state.restaurarDemo);
  const abrirAltaEnvio = useAppStore((state) => state.abrirAltaEnvio);
  const notificar = useAppStore((state) => state.notificar);

  return (
    <header className="no-print sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onAbrirMenu}
        aria-label="Abrir menú"
        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="size-5">
          <path d="M3 5.75A.75.75 0 0 1 3.75 5h12.5a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 5.75Zm0 4.25a.75.75 0 0 1 .75-.75h12.5a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 10Zm.75 3.5a.75.75 0 0 0 0 1.5h12.5a.75.75 0 0 0 0-1.5H3.75Z" />
        </svg>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <Button
          variante="secundario"
          tamano="sm"
          onClick={() => {
            restaurarDemo();
            notificar("Datos de demostración restaurados.", "info");
          }}
        >
          Restaurar demo
        </Button>

        <Button
          tamano="sm"
          icono={<Icon nombre="mas" className="size-4" />}
          onClick={() => {
            abrirAltaEnvio();
            router.push("/tickets");
          }}
        >
          Nuevo envío
        </Button>

        <div className="ml-2 flex items-center gap-2 border-l border-slate-200 pl-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-white">
            {iniciales(sesion?.nombre ?? "")}
          </span>
          <div className="hidden leading-tight sm:block">
            <p className="text-xs font-medium text-slate-800">{sesion?.nombre}</p>
            <p className="text-[11px] text-slate-400">
              {ROLES_USUARIO.find((r) => r.value === sesion?.rol)?.label}
            </p>
          </div>
          <BotonSalir className="rounded-lg px-2 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100">
            Salir
          </BotonSalir>
        </div>
      </div>
    </header>
  );
}
