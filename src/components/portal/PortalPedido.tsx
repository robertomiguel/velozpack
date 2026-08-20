"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ApiError, portalApi } from "@/api";
import type { PedidoCliente } from "@/api";
import { CostoResumen } from "@/components/tickets/CostoResumen";
import { TramoEnvio } from "@/components/tickets/TramoEnvio";
import { UbicacionFieldset } from "@/components/tickets/UbicacionFieldset";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { costoDeEnvio } from "@/lib/costoTicket";
import { fromInputDateTime, toInputDateTime } from "@/lib/format";
import { etiquetaZona, zonaSugerida } from "@/lib/zonas";
import { useAppStore } from "@/store/useAppStore";
import { PRIORIDADES, TIPOS_SERVICIO, UBICACION_VACIA } from "@/types";

function borradorInicial(): PedidoCliente {
  const enDosHoras = new Date(Date.now() + 2 * 60 * 60 * 1000);
  enDosHoras.setMinutes(0, 0, 0);
  return {
    origen: { ...UBICACION_VACIA },
    destino: { ...UBICACION_VACIA },
    tipoServicio: "normal",
    prioridad: "normal",
    fechaRetiro: enDosHoras.toISOString(),
    bultos: 1,
    pesoKg: 1,
    distanciaKm: 0,
    valorDeclarado: 0,
    requiereRetorno: false,
    descripcion: "",
  };
}

/**
 * Pedido del cliente. Más corto que el alta del backoffice a propósito: acá no
 * se elige zona, tarifa ni forma de pago — eso sale de las condiciones de la
 * cuenta y lo revisa el operador antes de confirmar.
 */
export function PortalPedido() {
  const router = useRouter();
  const sesion = useAppStore((state) => state.sesion);
  const clientes = useAppStore((state) => state.clientes);
  const empleados = useAppStore((state) => state.empleados);
  const tarifas = useAppStore((state) => state.tarifas);
  const tiposVehiculo = useAppStore((state) => state.tiposVehiculo);
  const notificar = useAppStore((state) => state.notificar);

  const [borrador, setBorrador] = useState<PedidoCliente>(borradorInicial);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const set = <K extends keyof PedidoCliente>(campo: K, valor: PedidoCliente[K]) =>
    setBorrador((actual) => ({ ...actual, [campo]: valor }));

  const zona = useMemo(
    () => zonaSugerida(borrador.origen, borrador.destino),
    [borrador.origen, borrador.destino],
  );

  const costo = useMemo(
    () =>
      costoDeEnvio(
        { ...borrador, clienteId: sesion?.clienteId ?? "", zona },
        { clientes, empleados, tarifas, tiposVehiculo },
      ),
    [borrador, zona, sesion?.clienteId, clientes, empleados, tarifas, tiposVehiculo],
  );

  const pedir = async () => {
    setEnviando(true);
    setError(null);
    try {
      const creado = await portalApi.pedir(sesion!.clienteId!, borrador);
      notificar(`Pedido ${creado.numero} enviado. Te lo confirmamos en breve.`);
      router.push(`/portal/envios/${creado.id}`);
    } catch (problema) {
      setError(
        problema instanceof ApiError
          ? problema.message
          : "No se pudo enviar el pedido.",
      );
      setEnviando(false);
    }
  };

  return (
    <form
      onSubmit={(evento) => {
        evento.preventDefault();
        void pedir();
      }}
      className="space-y-4"
    >
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Pedir un envío
        </h1>
        <p className="text-sm text-slate-500">
          Cargá los datos y te confirmamos el precio antes de salir a retirar.
        </p>
      </div>

      <UbicacionFieldset
        titulo="Retiro"
        valor={borrador.origen}
        onCambio={(ubicacion) => set("origen", ubicacion)}
      />
      <UbicacionFieldset
        titulo="Entrega"
        valor={borrador.destino}
        onCambio={(ubicacion) => set("destino", ubicacion)}
      />

      <TramoEnvio
        origen={borrador.origen}
        destino={borrador.destino}
        distanciaKm={borrador.distanciaKm}
        onDistancia={(km) => set("distanciaKm", km)}
      />

      <fieldset className="space-y-3 rounded-lg border border-slate-200 p-4">
        <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Qué enviás
        </legend>

        <Field label="Contenido" requerido>
          <Input
            value={borrador.descripcion}
            onChange={(e) => set("descripcion", e.target.value)}
            placeholder="2 cajas de documentación"
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Bultos" requerido>
            <Input
              type="number"
              inputMode="numeric"
              min={1}
              value={borrador.bultos}
              onChange={(e) => set("bultos", Number(e.target.value))}
            />
          </Field>
          <Field label="Peso (kg)" requerido>
            <Input
              type="number"
              inputMode="decimal"
              min={0}
              step="0.1"
              value={borrador.pesoKg}
              onChange={(e) => set("pesoKg", Number(e.target.value))}
            />
          </Field>
          <Field
            label="Valor declarado"
            className="col-span-2"
            ayuda="Sobre este valor se calcula el seguro. Dejalo en 0 si no querés asegurarlo."
          >
            <Input
              type="number"
              inputMode="numeric"
              min={0}
              step="1000"
              value={borrador.valorDeclarado}
              onChange={(e) => set("valorDeclarado", Number(e.target.value))}
            />
          </Field>
        </div>
      </fieldset>

      <fieldset className="space-y-3 rounded-lg border border-slate-200 p-4">
        <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Cuándo y cómo
        </legend>

        <Field label="Pasamos a retirar" requerido>
          <Input
            type="datetime-local"
            value={toInputDateTime(borrador.fechaRetiro)}
            onChange={(e) =>
              set("fechaRetiro", fromInputDateTime(e.target.value) || borrador.fechaRetiro)
            }
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Servicio">
            <Select
              opciones={TIPOS_SERVICIO}
              value={borrador.tipoServicio}
              onChange={(e) =>
                set("tipoServicio", e.target.value as PedidoCliente["tipoServicio"])
              }
            />
          </Field>
          <Field label="Urgencia">
            <Select
              opciones={PRIORIDADES}
              value={borrador.prioridad}
              onChange={(e) =>
                set("prioridad", e.target.value as PedidoCliente["prioridad"])
              }
            />
          </Field>
        </div>

        <Checkbox
          label="Necesito que vuelva al origen"
          descripcion="Por ejemplo, documentación firmada. Tiene un recargo."
          checked={borrador.requiereRetorno}
          onChange={(e) => set("requiereRetorno", e.target.checked)}
        />

        <Field label="Indicaciones para el cadete">
          <Textarea
            value={borrador.observaciones ?? ""}
            onChange={(e) => set("observaciones", e.target.value)}
            placeholder="Tocar timbre 4B, preguntar por…"
          />
        </Field>
      </fieldset>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <p className="text-sm font-semibold text-slate-900">Precio estimado</p>
          <p className="text-xs text-slate-500">Zona {etiquetaZona(zona)}</p>
        </div>

        {costo.total > 0 ? (
          <>
            <CostoResumen costo={costo} compacto />
            <p className="mt-2 text-xs text-slate-500">
              Es una estimación con la distancia calculada por calle. La confirmamos
              al aprobar el pedido.
            </p>
          </>
        ) : (
          <p className="text-sm text-slate-500">
            {borrador.distanciaKm
              ? "Para este servicio y zona te pasamos el precio al confirmar el pedido."
              : "Ubicá el retiro y la entrega en el mapa para ver el precio estimado."}
          </p>
        )}
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-inset ring-red-200">
          {error}
        </p>
      )}

      <Button type="submit" cargando={enviando} className="w-full">
        Enviar pedido
      </Button>
    </form>
  );
}
