"use client";

import { CostoResumen } from "@/components/tickets/CostoResumen";
import { Icon } from "@/components/ui/Icon";
import { formatFechaHora, formatMoneda, formatUbicacion } from "@/lib/format";
import { etiquetaZona } from "@/lib/zonas";
import type { CostoTicket, Zona } from "@/types";
import {
  entregaEstimadaDe,
  fechaRetiroDe,
  paqueteDe,
  retornoDe,
  servicioDe,
  textoRetiro,
} from "./borrador";
import type { BorradorPedido } from "./borrador";
import { MapaPedido } from "./MapaPedido";
import type { EstadoRuta } from "./useRutaPedido";

interface Props {
  borrador: BorradorPedido;
  ruta: EstadoRuta;
  costo: CostoTicket;
  zona: Zona;
  /** Vuelve al paso donde se carga ese dato. */
  onEditar: (paso: number) => void;
}

function Fila({
  titulo,
  valor,
  detalle,
  onEditar,
}: {
  titulo: string;
  valor: string;
  detalle?: string;
  onEditar: () => void;
}) {
  return (
    <div className="flex items-start gap-3 px-3.5 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {titulo}
        </p>
        <p className="text-sm font-medium text-slate-900">{valor}</p>
        {detalle && <p className="text-xs text-slate-500">{detalle}</p>}
      </div>
      <button
        type="button"
        onClick={onEditar}
        className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-marca-600 hover:bg-marca-50"
      >
        Editar
      </button>
    </div>
  );
}

/** Paso 4: todo el pedido en una pantalla, con el precio final antes de confirmar. */
export function PasoResumen({ borrador, ruta, costo, zona, onEditar }: Props) {
  const paquete = paqueteDe(borrador.tipoPaquete);
  const servicio = servicioDe(borrador.tipoServicio);
  const retorno = retornoDe(borrador);
  const retiro = fechaRetiroDe(borrador);
  const entrega = entregaEstimadaDe(borrador);

  return (
    <div className="space-y-3">
      <MapaPedido estado={ruta} alto="h-40" />

      <div className="divide-y divide-slate-200 rounded-xl bg-white ring-1 ring-inset ring-slate-200">
        <Fila
          titulo="Retiramos en"
          valor={formatUbicacion(borrador.origen)}
          detalle={borrador.origen.referencia || undefined}
          onEditar={() => onEditar(0)}
        />
        <Fila
          titulo="Entregamos en"
          valor={formatUbicacion(borrador.destino)}
          detalle={borrador.destino.referencia || undefined}
          onEditar={() => onEditar(0)}
        />
        {borrador.requiereRetorno && (
          <Fila
            titulo="Con retorno"
            valor={retorno ? formatUbicacion(retorno) : "Vuelve al domicilio de retiro"}
            onEditar={() => onEditar(0)}
          />
        )}
        <Fila
          titulo="Qué enviás"
          valor={
            borrador.bultos > 1
              ? `${borrador.bultos} × ${paquete.label}`
              : paquete.label
          }
          detalle={
            [
              borrador.contenido.trim(),
              borrador.valorDeclarado > 0
                ? `Asegurado por ${formatMoneda(borrador.valorDeclarado)}`
                : "",
            ]
              .filter(Boolean)
              .join(" · ") || undefined
          }
          onEditar={() => onEditar(1)}
        />
        <Fila
          titulo="Cuándo"
          valor={`${servicio.label} · pasamos ${textoRetiro(retiro)}`}
          detalle={entrega ? `Entrega estimada ${formatFechaHora(entrega)}` : undefined}
          onEditar={() => onEditar(2)}
        />
        {borrador.observaciones.trim() && (
          <Fila
            titulo="Indicaciones"
            valor={borrador.observaciones.trim()}
            onEditar={() => onEditar(2)}
          />
        )}
      </div>

      <div className="rounded-xl bg-white p-3.5 ring-1 ring-inset ring-slate-200">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <p className="text-sm font-semibold text-slate-900">Precio estimado</p>
          <p className="text-xs text-slate-500">Zona {etiquetaZona(zona)}</p>
        </div>

        {costo.total > 0 ? (
          <>
            <CostoResumen costo={costo} compacto />
            <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-500">
              <Icon nombre="alerta" className="mt-px size-3.5 shrink-0 text-slate-400" />
              Calculado con la distancia real por calle. Lo confirmamos al aprobar el
              pedido, antes de salir a retirar.
            </p>
          </>
        ) : (
          <p className="text-sm text-slate-500">
            Para esta zona y servicio te pasamos el precio al confirmar el pedido.
          </p>
        )}
      </div>
    </div>
  );
}
