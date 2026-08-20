"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Input } from "@/components/ui/Input";
import { TIPOS_PAQUETE } from "@/types";
import type { TipoPaquete } from "@/types";
import type { BorradorPedido } from "./borrador";

interface Props {
  borrador: BorradorPedido;
  onCambio: (cambios: Partial<BorradorPedido>) => void;
}

const MAX_BULTOS = 30;

/**
 * Dibujos de cada tamaño. El cliente no pesa lo que manda: reconoce el tamaño,
 * y de ahí sale el peso con el que se tarifa.
 */
const GLIFOS: Record<TipoPaquete, ReactNode> = {
  sobre: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="1.5" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  caja_chica: (
    <>
      <rect x="7" y="9" width="10" height="9" rx="1" />
      <path d="M12 9v9" />
    </>
  ),
  caja_grande: (
    <>
      <rect x="3.5" y="7" width="17" height="12" rx="1" />
      <path d="M12 7v12" />
    </>
  ),
  bulto: (
    <>
      <rect x="4" y="11" width="16" height="9" rx="1" />
      <rect x="7" y="4" width="10" height="7" rx="1" />
      <path d="M12 4v7M12 11v9" />
    </>
  ),
};

/** Paso 2: qué se manda. Cuatro tamaños y cuántos; el resto es opcional. */
export function PasoPaquete({ borrador, onCambio }: Props) {
  const [asegurando, setAsegurando] = useState(borrador.valorDeclarado > 0);

  const cambiarBultos = (delta: number) =>
    onCambio({
      bultos: Math.min(MAX_BULTOS, Math.max(1, borrador.bultos + delta)),
    });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {TIPOS_PAQUETE.map((paquete) => {
          const elegido = borrador.tipoPaquete === paquete.value;
          return (
            <button
              key={paquete.value}
              type="button"
              aria-pressed={elegido}
              onClick={() => onCambio({ tipoPaquete: paquete.value })}
              className={`flex flex-col items-start gap-2 rounded-xl p-3 text-left transition-colors ${
                elegido
                  ? "bg-marca-50 ring-2 ring-inset ring-marca-500"
                  : "bg-white ring-1 ring-inset ring-slate-200 hover:bg-slate-50"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.4}
                strokeLinejoin="round"
                aria-hidden
                className={`size-8 ${elegido ? "text-marca-600" : "text-slate-400"}`}
              >
                {GLIFOS[paquete.value]}
              </svg>
              <span>
                <span className="block text-sm font-semibold text-slate-900">
                  {paquete.label}
                </span>
                <span className="block text-xs text-slate-500">{paquete.detalle}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between rounded-xl bg-white p-3 ring-1 ring-inset ring-slate-200">
        <div>
          <p className="text-sm font-medium text-slate-900">¿Cuántos?</p>
          <p className="text-xs text-slate-500">Bultos del mismo tamaño</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => cambiarBultos(-1)}
            disabled={borrador.bultos <= 1}
            aria-label="Un bulto menos"
            className="size-10 rounded-lg text-xl font-medium text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 disabled:opacity-40"
          >
            −
          </button>
          <span className="w-10 text-center text-lg font-semibold tabular-nums text-slate-900">
            {borrador.bultos}
          </span>
          <button
            type="button"
            onClick={() => cambiarBultos(1)}
            disabled={borrador.bultos >= MAX_BULTOS}
            aria-label="Un bulto más"
            className="size-10 rounded-lg text-xl font-medium text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>

      <div className="space-y-2 rounded-xl bg-white p-3 ring-1 ring-inset ring-slate-200">
        <label
          htmlFor="contenido"
          className="block text-sm font-medium text-slate-900"
        >
          ¿Qué va adentro?{" "}
          <span className="font-normal text-slate-400">(opcional)</span>
        </label>
        <Input
          id="contenido"
          value={borrador.contenido}
          onChange={(e) => onCambio({ contenido: e.target.value })}
          placeholder="Repuestos, documentación, muestras…"
        />
      </div>

      <div className="rounded-xl bg-white p-3 ring-1 ring-inset ring-slate-200">
        {asegurando ? (
          <div className="space-y-2">
            <label
              htmlFor="valor"
              className="block text-sm font-medium text-slate-900"
            >
              ¿Cuánto vale lo que mandás?
            </label>
            <Input
              id="valor"
              type="number"
              inputMode="numeric"
              min={0}
              step="1000"
              value={borrador.valorDeclarado || ""}
              onChange={(e) => onCambio({ valorDeclarado: Number(e.target.value) })}
              placeholder="0"
            />
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-slate-500">
                Sobre ese valor se calcula el seguro.
              </p>
              <button
                type="button"
                onClick={() => {
                  setAsegurando(false);
                  onCambio({ valorDeclarado: 0 });
                }}
                className="shrink-0 text-xs font-medium text-slate-500 hover:text-slate-700"
              >
                No asegurar
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAsegurando(true)}
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            + Declarar valor y asegurarlo
          </button>
        )}
      </div>
    </div>
  );
}
