"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { aplicarFiltros, FILTROS_INICIALES } from "@/lib/filtrosTicket";
import type { FiltrosTicket } from "@/lib/filtrosTicket";
import { formatMoneda } from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";
import { ESTADOS_ABIERTOS } from "@/types";
import { TicketFilters } from "./TicketFilters";
import { TicketFormModal } from "./TicketFormModal";
import { TicketsTable } from "./TicketsTable";

export function TicketsScreen() {
  const tickets = useAppStore((state) => state.tickets);
  // El alta también se dispara desde el encabezado, por eso vive en el store.
  const altaAbierta = useAppStore((state) => state.altaEnvioAbierta);
  const abrirAlta = useAppStore((state) => state.abrirAltaEnvio);
  const cerrarAlta = useAppStore((state) => state.cerrarAltaEnvio);

  const [filtros, setFiltros] = useState<FiltrosTicket>(FILTROS_INICIALES);

  const filtrados = useMemo(
    () => aplicarFiltros(tickets, filtros),
    [tickets, filtros],
  );

  const abiertos = filtrados.filter((t) => ESTADOS_ABIERTOS.includes(t.estado));
  const facturado = filtrados
    .filter((t) => t.estado !== "cancelado")
    .reduce((total, t) => total + t.costo.total, 0);

  return (
    <>
      <PageHeader
        titulo="Envíos"
        descripcion={`${filtrados.length} envíos · ${abiertos.length} en curso · ${formatMoneda(facturado)} facturado`}
        acciones={
          <Button icono={<Icon nombre="mas" />} onClick={abrirAlta} tamano="sm">
            Nuevo envío
          </Button>
        }
      />

      <Card className="mb-4">
        <TicketFilters filtros={filtros} onCambio={setFiltros} />
      </Card>

      <Card sinPadding>
        <TicketsTable tickets={filtrados} />
      </Card>

      {altaAbierta && <TicketFormModal onCerrar={cerrarAlta} />}
    </>
  );
}
