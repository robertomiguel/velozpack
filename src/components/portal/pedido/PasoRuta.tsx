"use client";

import { ComboDireccion } from "@/components/mapa/ComboDireccion";
import type { DireccionAtajo } from "@/components/mapa/ComboDireccion";
import type { BorradorPedido } from "./borrador";
import { MapaPedido } from "./MapaPedido";
import type { EstadoRuta } from "./useRutaPedido";

interface Props {
  borrador: BorradorPedido;
  onCambio: (cambios: Partial<BorradorPedido>) => void;
  ruta: EstadoRuta;
  /** Domicilio de la cuenta, para volver a él después de haberlo cambiado. */
  atajo?: DireccionAtajo;
}

/** Interruptor de una línea; más rápido de tocar que un checkbox chico. */
function Interruptor({
  titulo,
  detalle,
  activo,
  onCambio,
}: {
  titulo: string;
  detalle: string;
  activo: boolean;
  onCambio: (activo: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      onClick={() => onCambio(!activo)}
      className={`flex w-full items-center gap-3 rounded-xl p-3 text-left ring-1 ring-inset transition-colors ${
        activo ? "bg-violet-50 ring-violet-300" : "bg-white ring-slate-200"
      }`}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-slate-900">{titulo}</span>
        <span className="block text-xs text-slate-500">{detalle}</span>
      </span>
      <span
        className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${
          activo ? "bg-violet-600" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${
            activo ? "left-4.5" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}

/**
 * Paso 1: origen y destino en dos combos con autocompletado, y el mapa debajo.
 * El origen ya viene cargado con el domicilio de la cuenta — que se geocodifica
 * al dar de alta al cliente — así que en el caso normal solo se escribe uno.
 */
export function PasoRuta({ borrador, onCambio, ruta, atajo }: Props) {
  return (
    <div className="space-y-3">
      <div className="space-y-4 rounded-xl bg-white p-3.5 ring-1 ring-inset ring-slate-200">
        <ComboDireccion
          etiqueta="Origen"
          valor={borrador.origen}
          onCambio={(origen) => onCambio({ origen })}
          tono="azul"
          placeholder="¿De dónde retiramos?"
          atajo={atajo}
          conGps
        />
        <ComboDireccion
          etiqueta="Destino"
          valor={borrador.destino}
          onCambio={(destino) => onCambio({ destino })}
          tono="marca"
          placeholder="¿A dónde lo llevamos?"
          autoFocus
        />
      </div>

      <MapaPedido estado={ruta} />

      <Interruptor
        titulo="El cadete tiene que volver con algo"
        detalle="Documentación firmada, remito conformado, un cambio."
        activo={borrador.requiereRetorno}
        onCambio={(requiereRetorno) =>
          onCambio({ requiereRetorno, retornoAparte: false })
        }
      />

      {borrador.requiereRetorno && (
        <div className="space-y-3 rounded-xl bg-violet-50/60 p-3 ring-1 ring-inset ring-violet-200">
          <p className="text-xs font-medium text-violet-900">¿A dónde vuelve?</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { aparte: false, label: "Al origen", detalle: "Vuelve de donde salió" },
              { aparte: true, label: "A otra dirección", detalle: "La indicás vos" },
            ].map((opcion) => (
              <button
                key={opcion.label}
                type="button"
                onClick={() => onCambio({ retornoAparte: opcion.aparte })}
                className={`rounded-lg p-2.5 text-left ring-1 ring-inset transition-colors ${
                  borrador.retornoAparte === opcion.aparte
                    ? "bg-white ring-2 ring-violet-500"
                    : "bg-white/60 ring-violet-200 hover:bg-white"
                }`}
              >
                <span className="block text-sm font-medium text-slate-900">
                  {opcion.label}
                </span>
                <span className="block text-xs text-slate-500">{opcion.detalle}</span>
              </button>
            ))}
          </div>

          {borrador.retornoAparte && (
            <div className="rounded-lg bg-white p-3 ring-1 ring-inset ring-violet-200">
              <ComboDireccion
                etiqueta="Retorno"
                valor={borrador.ubicacionRetorno}
                onCambio={(ubicacionRetorno) => onCambio({ ubicacionRetorno })}
                tono="violeta"
                placeholder="¿A qué dirección vuelve?"
                autoFocus
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
