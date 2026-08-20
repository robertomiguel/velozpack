import type { ReactNode } from "react";
import { GuardRol } from "@/components/auth/GuardRol";
import { HydrationGate } from "@/components/layout/HydrationGate";
import { ShellMovil } from "@/components/layout/ShellMovil";
import type { ItemMovil } from "@/components/layout/ShellMovil";

const ITEMS: ItemMovil[] = [
  { href: "/cadete", label: "Recorrido", icono: "mapa" },
  { href: "/cadete/envios", label: "Envíos", icono: "envios" },
  { href: "/cadete/perfil", label: "Perfil", icono: "empleados" },
];

/** Aplicación del cadete: pensada para usarse en la calle, desde el teléfono. */
export default function CadeteLayout({ children }: { children: ReactNode }) {
  return (
    <HydrationGate>
      <GuardRol roles={["cadete"]}>
        <ShellMovil titulo="VelozPack" items={ITEMS}>
          {children}
        </ShellMovil>
      </GuardRol>
    </HydrationGate>
  );
}
