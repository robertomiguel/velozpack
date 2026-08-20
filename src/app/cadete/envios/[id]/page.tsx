import { CadeteEnvioDetalle } from "@/components/cadete/CadeteEnvioDetalle";

export default async function CadeteEnvioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CadeteEnvioDetalle ticketId={id} />;
}
