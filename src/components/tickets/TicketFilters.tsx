"use client";

import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import type { FiltrosTicket } from "@/lib/filtrosTicket";
import { useAppStore } from "@/store/useAppStore";
import { ESTADOS_TICKET, TIPOS_SERVICIO } from "@/types";

interface Props {
  filtros: FiltrosTicket;
  onCambio: (filtros: FiltrosTicket) => void;
}

export function TicketFilters({ filtros, onCambio }: Props) {
  const clientes = useAppStore((state) => state.clientes);
  const empleados = useAppStore((state) => state.empleados);

  const set = <K extends keyof FiltrosTicket>(campo: K, valor: FiltrosTicket[K]) =>
    onCambio({ ...filtros, [campo]: valor });

  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
      <SearchInput
        valor={filtros.texto}
        onCambio={(texto) => set("texto", texto)}
        placeholder="Nº, dirección, contenido…"
        className="lg:col-span-2"
      />
      <Select
        opciones={ESTADOS_TICKET}
        placeholder="Todos los estados"
        value={filtros.estado}
        onChange={(e) => set("estado", e.target.value as FiltrosTicket["estado"])}
      />
      <Select
        opciones={clientes.map((c) => ({ value: c.id, label: c.razonSocial }))}
        placeholder="Todos los clientes"
        value={filtros.clienteId}
        onChange={(e) => set("clienteId", e.target.value)}
      />
      <Select
        opciones={empleados
          .filter((e) => e.rol === "cadete")
          .map((e) => ({ value: e.id, label: `${e.apellido}, ${e.nombre}` }))}
        placeholder="Todos los cadetes"
        value={filtros.cadeteId}
        onChange={(e) => set("cadeteId", e.target.value)}
      />
      <Select
        opciones={TIPOS_SERVICIO}
        placeholder="Todos los servicios"
        value={filtros.tipoServicio}
        onChange={(e) =>
          set("tipoServicio", e.target.value as FiltrosTicket["tipoServicio"])
        }
      />
    </div>
  );
}
