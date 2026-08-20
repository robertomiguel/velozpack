import { Badge } from "@/components/ui/Badge";
import type { ColorBadge } from "@/components/ui/Badge";
import { ESTADOS_TICKET } from "@/types";
import type { EstadoTicket } from "@/types";

const COLORES: Record<EstadoTicket, ColorBadge> = {
  a_confirmar: "marca",
  pendiente: "gris",
  asignado: "azul",
  retirado: "violeta",
  en_transito: "cian",
  entregado: "verde",
  no_entregado: "rojo",
  cancelado: "ambar",
};

export function EstadoTicketBadge({ estado }: { estado: EstadoTicket }) {
  const label = ESTADOS_TICKET.find((e) => e.value === estado)?.label ?? estado;
  return <Badge color={COLORES[estado]}>{label}</Badge>;
}
