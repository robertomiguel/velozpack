"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { portalApi } from "@/api";
import type { SeguimientoPublico } from "@/api";
import { EstadoTicketBadge } from "@/components/tickets/EstadoTicketBadge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { formatFechaHora } from "@/lib/format";
import { ESTADOS_TICKET } from "@/types";

interface Props {
  /** Código de la URL. Sin él se muestra solo el buscador. */
  codigo?: string;
}

type Estado =
  | { tipo: "vacio" }
  | { tipo: "buscando" }
  | { tipo: "encontrado"; envio: SeguimientoPublico }
  | { tipo: "sinResultado"; codigo: string };

/**
 * Seguimiento público: cualquiera con el código ve el estado, sin ingresar.
 * Por eso muestra solo localidades y no direcciones, precios ni datos de contacto.
 */
export function SeguimientoScreen({ codigo }: Props) {
  const router = useRouter();
  const [texto, setTexto] = useState(codigo ?? "");
  const [estado, setEstado] = useState<Estado>(
    codigo ? { tipo: "buscando" } : { tipo: "vacio" },
  );

  useEffect(() => {
    if (!codigo) return;
    let vivo = true;
    portalApi.seguimiento(codigo).then((envio) => {
      if (!vivo) return;
      setEstado(envio ? { tipo: "encontrado", envio } : { tipo: "sinResultado", codigo });
    });
    return () => {
      vivo = false;
    };
  }, [codigo]);

  const envio = estado.tipo === "encontrado" ? estado.envio : null;

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto w-full max-w-lg space-y-5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-marca-600 text-sm font-bold text-white">
            VP
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold text-slate-900">VelozPack</span>
            <span className="block text-xs text-slate-500">Seguimiento de envíos</span>
          </span>
        </Link>

        <form
          onSubmit={(evento) => {
            evento.preventDefault();
            const limpio = texto.trim();
            if (limpio) router.push(`/seguimiento/${encodeURIComponent(limpio)}`);
          }}
          className="flex gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
        >
          <Input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="VP-XXXXXXXX"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Código de seguimiento"
            className="font-mono uppercase"
          />
          <Button type="submit" className="shrink-0">
            Buscar
          </Button>
        </form>

        {estado.tipo === "buscando" && (
          <p className="text-center text-sm text-slate-500">Buscando el envío…</p>
        )}

        {estado.tipo === "sinResultado" && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
            <p className="text-sm font-medium text-slate-800">
              No encontramos ningún envío con ese código
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Revisá que esté completo. Se ve así:{" "}
              <span className="font-mono">VP-ABCD2345</span>.
            </p>
          </div>
        )}

        {envio && (
          <>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-sm text-slate-400">{envio.codigo}</p>
                  <p className="text-lg font-semibold text-slate-900">{envio.numero}</p>
                </div>
                <EstadoTicketBadge estado={envio.estado} />
              </div>

              <p className="mt-3 text-sm text-slate-600">{envio.descripcion}</p>
              <p className="mt-1 text-xs text-slate-500">Enviado por {envio.remitente}</p>

              <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-sm">
                <p className="flex gap-2 text-slate-700">
                  <span className="w-14 shrink-0 text-xs text-slate-400">Desde</span>
                  {envio.origen}
                </p>
                <p className="flex gap-2 text-slate-700">
                  <span className="w-14 shrink-0 text-xs text-slate-400">Hasta</span>
                  {envio.destino}
                </p>
                <p className="flex gap-2 text-slate-700">
                  <span className="w-14 shrink-0 text-xs text-slate-400">
                    {envio.fechaEntregaReal ? "Entregado" : "Estimada"}
                  </span>
                  {formatFechaHora(envio.fechaEntregaReal ?? envio.fechaEntregaEstimada)}
                </p>
              </div>

              {envio.receptorNombre && (
                <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                  <Icon nombre="check" className="mr-1 inline size-4" />
                  Recibió {envio.receptorNombre}.
                </p>
              )}
              {envio.motivoNoEntrega && (
                <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  No se pudo entregar: {envio.motivoNoEntrega}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="mb-4 text-sm font-semibold text-slate-900">Movimientos</p>
              <ol className="relative space-y-4 border-l border-slate-200 pl-5">
                {[...envio.eventos].reverse().map((evento, indice) => (
                  <li key={`${evento.estado}-${evento.fecha}`} className="relative">
                    <span
                      className={`absolute -left-[27px] top-1 size-3 rounded-full ring-4 ring-white ${
                        indice === 0 ? "bg-marca-600" : "bg-slate-300"
                      }`}
                    />
                    <p className="text-sm font-medium text-slate-800">
                      {ESTADOS_TICKET.find((e) => e.value === evento.estado)?.label ??
                        evento.estado}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatFechaHora(evento.fecha)}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </>
        )}

        <p className="text-center text-xs text-slate-400">
          ¿Sos cliente? <Link href="/portal" className="underline">Ingresá a tu cuenta</Link>
        </p>
      </div>
    </main>
  );
}
