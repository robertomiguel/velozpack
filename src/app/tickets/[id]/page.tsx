import { TicketDetalle } from "@/components/tickets/TicketDetalle";

export default async function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TicketDetalle ticketId={id} />;
}
