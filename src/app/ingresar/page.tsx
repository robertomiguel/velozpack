import { IngresoScreen } from "@/components/auth/IngresoScreen";
import { HydrationGate } from "@/components/layout/HydrationGate";
import { NavPublica } from "@/components/layout/NavPublica";

export const metadata = { title: "Ingresar · VelozPack" };

export default function IngresarPage() {
  return (
    <>
      <NavPublica actual="ingresar" />
      <HydrationGate>
        <IngresoScreen />
      </HydrationGate>
    </>
  );
}
