import { HydrationGate } from "@/components/layout/HydrationGate";
import { NavPublica } from "@/components/layout/NavPublica";
import { SeguimientoScreen } from "@/components/portal/SeguimientoScreen";

export const metadata = { title: "Seguimiento · VelozPack" };

export default async function SeguimientoCodigoPage({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  const { codigo } = await params;
  return (
    <>
      <NavPublica actual="seguimiento" />
      <HydrationGate>
        <SeguimientoScreen codigo={decodeURIComponent(codigo)} />
      </HydrationGate>
    </>
  );
}
