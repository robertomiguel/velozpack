import { formatMoneda } from "@/lib/format";
import { margenTicket } from "@/lib/tarifas";
import type { CostoTicket } from "@/types";

interface Props {
  costo: CostoTicket;
  compacto?: boolean;
}

/** Desglose del precio del envío, tal como se factura al cliente. */
export function CostoResumen({ costo, compacto = false }: Props) {
  const lineas: { label: string; valor: number; oculto?: boolean }[] = [
    { label: "Tarifa base", valor: costo.base },
    { label: "Adicional distancia", valor: costo.adicionalDistancia, oculto: !costo.adicionalDistancia },
    { label: "Adicional peso", valor: costo.adicionalPeso, oculto: !costo.adicionalPeso },
    { label: "Seguro", valor: costo.seguro, oculto: !costo.seguro },
    { label: "Retorno", valor: costo.retorno, oculto: !costo.retorno },
    { label: "Descuento cliente", valor: -costo.descuento, oculto: !costo.descuento },
  ];

  return (
    <div className="rounded-lg bg-slate-50 p-4 text-sm ring-1 ring-inset ring-slate-200">
      <dl className="space-y-1.5">
        {lineas
          .filter((linea) => !linea.oculto)
          .map((linea) => (
            <div key={linea.label} className="flex justify-between gap-4">
              <dt className="text-slate-500">{linea.label}</dt>
              <dd className="tabular-nums text-slate-700">
                {formatMoneda(linea.valor)}
              </dd>
            </div>
          ))}

        <div className="flex justify-between gap-4 border-t border-slate-200 pt-1.5">
          <dt className="text-slate-500">Subtotal</dt>
          <dd className="tabular-nums text-slate-700">
            {formatMoneda(costo.subtotal)}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">IVA 21%</dt>
          <dd className="tabular-nums text-slate-700">{formatMoneda(costo.iva)}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-slate-200 pt-1.5">
          <dt className="font-semibold text-slate-900">Total</dt>
          <dd className="text-base font-semibold tabular-nums text-slate-900">
            {formatMoneda(costo.total)}
          </dd>
        </div>
      </dl>

      {!compacto && (
        <dl className="mt-3 space-y-1.5 border-t border-dashed border-slate-300 pt-3 text-xs">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Comisión cadete</dt>
            <dd className="tabular-nums text-slate-600">
              {formatMoneda(costo.comisionCadete)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Costo del vehículo</dt>
            <dd className="tabular-nums text-slate-600">
              {formatMoneda(costo.costoOperativo)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="font-medium text-slate-600">Margen estimado</dt>
            <dd
              className={`font-semibold tabular-nums ${
                margenTicket(costo) >= 0 ? "text-emerald-600" : "text-red-600"
              }`}
            >
              {formatMoneda(margenTicket(costo))}
            </dd>
          </div>
        </dl>
      )}

      {costo.manual && (
        <p className="mt-3 rounded bg-amber-50 px-2 py-1 text-xs text-amber-700">
          Total fijado manualmente.
        </p>
      )}
    </div>
  );
}
