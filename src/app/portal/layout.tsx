import type { ReactNode } from "react";
import { GuardRol } from "@/components/auth/GuardRol";
import { HydrationGate } from "@/components/layout/HydrationGate";
import { ShellMovil } from "@/components/layout/ShellMovil";
import type { ItemMovil } from "@/components/layout/ShellMovil";

const ITEMS: ItemMovil[] = [
  { href: "/portal", label: "Envíos", icono: "envios" },
  { href: "/portal/pedir", label: "Pedir", icono: "mas" },
  { href: "/portal/perfil", label: "Perfil", icono: "clientes" },
];

/** Portal del cliente: pedidos y seguimiento de sus envíos. */
export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <HydrationGate>
      <GuardRol roles={["cliente"]}>
        <ShellMovil titulo="VelozPack" items={ITEMS} ancho="amplio">
          {children}
        </ShellMovil>
      </GuardRol>
    </HydrationGate>
  );
}
