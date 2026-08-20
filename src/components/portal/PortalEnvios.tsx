"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { enviosDeCliente } from "@/api";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { useAppStore } from "@/store/useAppStore";
import { ESTADOS_VIGENTES } from "@/types";
import { TarjetaEnvio } from "./TarjetaEnvio";

type Solapa = "curso" | "todos";

export function PortalEnvios() {
  const sesion = useAppStore((state) => state.sesion);
  const tickets = useAppStore((state) => state.tickets);
  const [solapa, setSolapa] = useState<Solapa>("curso");

  const propios = useMemo(
    () => enviosDeCliente(tickets, sesion?.clienteId),
    [tickets, sesion?.clienteId],
  );
  const enCurso = propios.filter((t) => ESTADOS_VIGENTES.includes(t.estado));
  const visibles = solapa === "curso" ? enCurso : propios;

  const solapas: { valor: Solapa; label: string; total: number }[] = [
    { valor: "curso", label: "En curso", total: enCurso.length },
    { valor: "todos", label: "Todos", total: propios.length },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Mis envíos
        </h1>
        <Link href="/portal/pedir">
          <Button tamano="sm" icono={<Icon nombre="mas" className="size-4" />}>
            Pedir un envío
          </Button>
        </Link>
      </div>

      <div className="flex gap-1 rounded-lg bg-slate-200/70 p-1">
        {solapas.map((opcion) => (
          <button
            key={opcion.valor}
            type="button"
            onClick={() => setSolapa(opcion.valor)}
            className={`min-h-9 flex-1 rounded-md px-3 text-sm font-medium transition-colors ${
              solapa === opcion.valor
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600"
            }`}
          >
            {opcion.label}
            <span className="ml-1.5 text-xs text-slate-400">{opcion.total}</span>
          </button>
        ))}
      </div>

      {visibles.length ? (
        <div className="space-y-3">
          {visibles.map((ticket) => (
            <TarjetaEnvio key={ticket.id} ticket={ticket} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white">
          <EmptyState
            titulo={solapa === "curso" ? "No tenés envíos en curso" : "Todavía no pediste envíos"}
            mensaje="Cargá un pedido y lo confirmamos en el momento."
            accion={
              <Link href="/portal/pedir">
                <Button tamano="sm">Pedir un envío</Button>
              </Link>
            }
          />
        </div>
      )}
    </div>
  );
}
