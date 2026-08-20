import { SeguimientoScreen } from "@/components/portal/SeguimientoScreen";

export const metadata = { title: "Seguimiento · VelozPack" };

export default async function SeguimientoCodigoPage({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  const { codigo } = await params;
  return <SeguimientoScreen codigo={decodeURIComponent(codigo)} />;
}
