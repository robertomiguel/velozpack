import { PortalEnvioDetalle } from "@/components/portal/PortalEnvioDetalle";

export default async function PortalEnvioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PortalEnvioDetalle ticketId={id} />;
}
