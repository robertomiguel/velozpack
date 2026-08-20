import { HydrationGate } from "@/components/layout/HydrationGate";
import { NavPublica } from "@/components/layout/NavPublica";
import { SeguimientoScreen } from "@/components/portal/SeguimientoScreen";

export const metadata = { title: "Seguimiento · VelozPack" };

export default function SeguimientoPage() {
  return (
    <>
      <NavPublica actual="seguimiento" />
      <HydrationGate>
        <SeguimientoScreen />
      </HydrationGate>
    </>
  );
}
