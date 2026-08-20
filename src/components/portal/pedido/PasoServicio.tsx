"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import {
  formatFechaHora,
  formatMoneda,
  fromInputDateTime,
  toInputDateTime,
} from "@/lib/format";
import type { CostoTicket, TipoServicio } from "@/types";
import { fechaRetiroDe, SERVICIOS, textoRetiro } from "./borrador";
import type { BorradorPedido } from "./borrador";

interface Props {
  borrador: BorradorPedido;
  onCambio: (cambios: Partial<BorradorPedido>) => void;
  /** Precio de cada servicio con este envío. Sin tarifa vigente, total en 0. */
  precios: Record<TipoServicio, CostoTicket>;
}

/** Cuándo puede empezar un programado: en media hora, no ahora mismo. */
function minimoProgramado(): string {
  const fecha = new Date();
  fecha.setMinutes(fecha.getMinutes() + 30, 0, 0);
  return toInputDateTime(fecha.toISOString());
}

/** Paso 3: la urgencia, que es lo único que mueve el precio a esta altura. */
export function PasoServicio({ borrador, onCambio, precios }: Props) {
  const [conNota, setConNota] = useState(!!borrador.observaciones);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {SERVICIOS.map((servicio) => {
          const elegido = borrador.tipoServicio === servicio.value;
          const total = precios[servicio.value]?.total ?? 0;
          const retiro =
            servicio.value === "programado"
              ? borrador.fechaProgramada
              : fechaRetiroDe({ ...borrador, tipoServicio: servicio.value });

          return (
            <div key={servicio.value}>
              <button
                type="button"
                aria-pressed={elegido}
                onClick={() => onCambio({ tipoServicio: servicio.value })}
                className={`flex w-full items-center gap-3 p-3.5 text-left transition-colors ${
                  elegido
                    ? "rounded-t-xl bg-marca-50 ring-2 ring-inset ring-marca-500"
                    : "rounded-xl bg-white ring-1 ring-inset ring-slate-200 hover:bg-slate-50"
                } ${elegido && servicio.value !== "programado" ? "rounded-b-xl" : ""}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-900">
                    {servicio.label}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {servicio.promesa}
                  </span>
                  {retiro && servicio.value !== "programado" && (
                    <span className="mt-0.5 block text-xs text-slate-400">
                      Pasamos {textoRetiro(retiro)}
                    </span>
                  )}
                </span>

                <span className="shrink-0 text-right">
                  {total > 0 ? (
                    <>
                      <span className="block text-base font-semibold tabular-nums text-slate-900">
                        {formatMoneda(total)}
                      </span>
                      <span className="block text-[11px] text-slate-400">
                        IVA incluido
                      </span>
                    </>
                  ) : (
                    <span className="block text-xs font-medium text-slate-500">
                      Te lo cotizamos
                    </span>
                  )}
                </span>
              </button>

              {elegido && servicio.value === "programado" && (
                <div className="space-y-1.5 rounded-b-xl bg-marca-50 px-3.5 pb-3.5 ring-2 ring-inset ring-marca-500">
                  <label
                    htmlFor="programado"
                    className="block text-xs font-medium text-slate-600"
                  >
                    ¿Cuándo pasamos a retirar?
                  </label>
                  <Input
                    id="programado"
                    type="datetime-local"
                    min={minimoProgramado()}
                    value={toInputDateTime(borrador.fechaProgramada)}
                    onChange={(e) =>
                      onCambio({ fechaProgramada: fromInputDateTime(e.target.value) })
                    }
                  />
                  {borrador.fechaProgramada && (
                    <p className="text-xs text-slate-500">
                      {formatFechaHora(borrador.fechaProgramada)}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="rounded-xl bg-white p-3 ring-1 ring-inset ring-slate-200">
        {conNota ? (
          <div className="space-y-1.5">
            <label
              htmlFor="observaciones"
              className="block text-sm font-medium text-slate-900"
            >
              Indicaciones para el cadete
            </label>
            <Textarea
              id="observaciones"
              rows={2}
              value={borrador.observaciones}
              onChange={(e) => onCambio({ observaciones: e.target.value })}
              placeholder="Tocar timbre 4B, preguntar por Ana…"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConNota(true)}
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            + Agregar indicaciones para el cadete
          </button>
        )}
      </div>
    </div>
  );
}
