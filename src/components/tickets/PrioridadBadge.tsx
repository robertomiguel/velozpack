import { Badge } from "@/components/ui/Badge";
import type { ColorBadge } from "@/components/ui/Badge";
import { PRIORIDADES } from "@/types";
import type { Prioridad } from "@/types";

const COLORES: Record<Prioridad, ColorBadge> = {
  alta: "rojo",
  normal: "azul",
  baja: "gris",
};

export function PrioridadBadge({ prioridad }: { prioridad: Prioridad }) {
  const label = PRIORIDADES.find((p) => p.value === prioridad)?.label ?? prioridad;
  return <Badge color={COLORES[prioridad]}>{label}</Badge>;
}
