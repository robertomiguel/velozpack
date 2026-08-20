"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ApiError, portalApi } from "@/api";
import type { PedidoCliente } from "@/api";
import type { DireccionAtajo } from "@/components/mapa/ComboDireccion";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { costoDeEnvio } from "@/lib/costoTicket";
import { formatMoneda, redondear } from "@/lib/format";
import { tieneCoordenadas } from "@/lib/geo";
import { COSTO_VACIO } from "@/lib/tarifas";
import { zonaSugerida } from "@/lib/zonas";
import { useAppStore } from "@/store/useAppStore";
import { TIPOS_SERVICIO, UBICACION_VACIA } from "@/types";
import type { CostoTicket, TipoServicio, Ubicacion } from "@/types";
import {
  borradorInicial,
  descripcionDe,
  fechaRetiroDe,
  pesoDe,
  retornoDe,
  servicioDe,
} from "./borrador";
import type { BorradorPedido } from "./borrador";
import { PasoPaquete } from "./PasoPaquete";
import { PasoResumen } from "./PasoResumen";
import { PasoRuta } from "./PasoRuta";
import { PasoServicio } from "./PasoServicio";
import { useRutaPedido } from "./useRutaPedido";

const PASOS = [
  { titulo: "¿De dónde a dónde?", ayuda: "Buscá las direcciones y mirá el camino." },
  { titulo: "¿Qué enviás?", ayuda: "Elegí el tamaño y cuántos bultos son." },
  { titulo: "¿Para cuándo?", ayuda: "Cada opción con su precio final." },
  { titulo: "Confirmá el envío", ayuda: "Revisá que esté todo bien y listo." },
];

const ubicada = (ubicacion: Ubicacion) =>
  tieneCoordenadas(ubicacion) && !!ubicacion.calle;

/**
 * Pedido del cliente, en cuatro pasos cortos: ruta, paquete, urgencia y
 * confirmación. La idea es que se pueda pedir un envío desde el teléfono, con
 * una mano y en menos de un minuto — el resto (zona, tarifa, forma de pago,
 * peso exacto) se deduce acá o lo resuelve el operador al confirmar.
 */
export function PortalPedido() {
  const router = useRouter();
  const sesion = useAppStore((state) => state.sesion);
  const clientes = useAppStore((state) => state.clientes);
  const empleados = useAppStore((state) => state.empleados);
  const tarifas = useAppStore((state) => state.tarifas);
  const tiposVehiculo = useAppStore((state) => state.tiposVehiculo);
  const notificar = useAppStore((state) => state.notificar);

  const clienteId = sesion?.clienteId ?? "";
  const cliente = clientes.find((c) => c.id === clienteId);

  const [paso, setPaso] = useState(0);
  const [borrador, setBorrador] = useState<BorradorPedido>(() =>
    borradorInicial(
      cliente?.direccion.calle ? { ...cliente.direccion } : { ...UBICACION_VACIA },
    ),
  );
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const cambiar = (cambios: Partial<BorradorPedido>) => {
    setBorrador((actual) => ({ ...actual, ...cambios }));
    setError(null);
  };

  const ruta = useRutaPedido(borrador.origen, borrador.destino, retornoDe(borrador));
  /** Los kilómetros que tarifan el envío salen del ruteo, no de un campo del formulario. */
  const distanciaKm = redondear(ruta.distanciaKm);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [paso]);

  const zona = useMemo(
    () => zonaSugerida(borrador.origen, borrador.destino),
    [borrador.origen, borrador.destino],
  );

  /** Precio de cada servicio con este mismo envío: es lo que compara el cliente. */
  const precios = useMemo(() => {
    const catalogos = { clientes, empleados, tarifas, tiposVehiculo };
    const comun = {
      clienteId,
      zona,
      distanciaKm,
      pesoKg: pesoDe(borrador),
      valorDeclarado: borrador.valorDeclarado,
      requiereRetorno: borrador.requiereRetorno,
    };
    return Object.fromEntries(
      TIPOS_SERVICIO.map((servicio) => [
        servicio.value,
        costoDeEnvio({ ...comun, tipoServicio: servicio.value }, catalogos),
      ]),
    ) as Record<TipoServicio, CostoTicket>;
  }, [borrador, distanciaKm, clienteId, zona, clientes, empleados, tarifas, tiposVehiculo]);

  const costo = precios[borrador.tipoServicio] ?? COSTO_VACIO;

  /** Qué le falta al paso actual, dicho como se lo diríamos al cliente. */
  const loQueFalta = (): string | null => {
    if (paso === 0) {
      if (!ubicada(borrador.origen)) return "Elegí de dónde retiramos el envío.";
      if (!ubicada(borrador.destino)) return "Elegí a dónde lo entregamos.";
      if (borrador.retornoAparte && !ubicada(borrador.ubicacionRetorno)) {
        return "Indicá a qué dirección vuelve el retorno.";
      }
      if (!ruta.ruta) return "Estamos calculando el camino, un segundo.";
    }
    if (paso === 2 && borrador.tipoServicio === "programado") {
      if (!borrador.fechaProgramada) return "Elegí el día y la hora del retiro.";
      if (new Date(borrador.fechaProgramada).getTime() < Date.now()) {
        return "Ese horario ya pasó. Elegí uno más adelante.";
      }
    }
    return null;
  };

  const pedir = async () => {
    setEnviando(true);
    setError(null);

    const pedido: PedidoCliente = {
      origen: borrador.origen,
      destino: borrador.destino,
      tipoServicio: borrador.tipoServicio,
      prioridad: servicioDe(borrador.tipoServicio).prioridad,
      fechaRetiro: fechaRetiroDe(borrador),
      bultos: borrador.bultos,
      pesoKg: pesoDe(borrador),
      distanciaKm,
      valorDeclarado: borrador.valorDeclarado,
      requiereRetorno: borrador.requiereRetorno,
      ubicacionRetorno: retornoDe(borrador),
      tipoPaquete: borrador.tipoPaquete,
      descripcion: descripcionDe(borrador),
      observaciones: borrador.observaciones.trim() || undefined,
    };

    try {
      const creado = await portalApi.pedir(clienteId, pedido);
      notificar(`Pedido ${creado.numero} enviado. Te lo confirmamos en breve.`);
      router.push(`/portal/envios/${creado.id}`);
    } catch (problema) {
      setError(
        problema instanceof ApiError ? problema.message : "No se pudo enviar el pedido.",
      );
      setEnviando(false);
    }
  };

  const avanzar = () => {
    const falta = loQueFalta();
    if (falta) {
      setError(falta);
      return;
    }
    if (paso < PASOS.length - 1) {
      setError(null);
      setPaso(paso + 1);
      return;
    }
    void pedir();
  };

  const atajo: DireccionAtajo | undefined = cliente?.direccion.calle
    ? { label: "Mi domicilio", ubicacion: { ...cliente.direccion } }
    : undefined;

  const ultimo = paso === PASOS.length - 1;

  return (
    <form
      onSubmit={(evento) => {
        evento.preventDefault();
        avanzar();
      }}
      className="space-y-4"
    >
      <header className="space-y-2.5">
        <div className="flex items-center gap-2">
          {paso > 0 && (
            <button
              type="button"
              onClick={() => setPaso(paso - 1)}
              aria-label="Volver al paso anterior"
              className="-ml-1 rounded-lg p-1.5 text-slate-500 hover:bg-slate-200"
            >
              <Icon nombre="flecha" className="size-5 rotate-180" />
            </button>
          )}
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Paso {paso + 1} de {PASOS.length}
            </p>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900">
              {PASOS[paso].titulo}
            </h1>
          </div>
        </div>

        <div className="flex gap-1" aria-hidden>
          {PASOS.map((etapa, indice) => (
            <span
              key={etapa.titulo}
              className={`h-1 flex-1 rounded-full transition-colors ${
                indice <= paso ? "bg-marca-600" : "bg-slate-300"
              }`}
            />
          ))}
        </div>

        <p className="text-sm text-slate-500">{PASOS[paso].ayuda}</p>
      </header>

      {paso === 0 && (
        <PasoRuta
          borrador={borrador}
          onCambio={cambiar}
          ruta={ruta}
          atajo={atajo}
        />
      )}
      {paso === 1 && <PasoPaquete borrador={borrador} onCambio={cambiar} />}
      {paso === 2 && (
        <PasoServicio borrador={borrador} onCambio={cambiar} precios={precios} />
      )}
      {paso === 3 && (
        <PasoResumen
          borrador={borrador}
          ruta={ruta}
          costo={costo}
          zona={zona}
          onEditar={setPaso}
        />
      )}

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-inset ring-red-200">
          {error}
        </p>
      )}

      <div className="space-y-2">
        <Button
          type="submit"
          cargando={enviando}
          className="h-12 w-full text-base shadow-md"
        >
          {ultimo
            ? costo.total > 0
              ? `Pedir por ${formatMoneda(costo.total)}`
              : "Enviar el pedido"
            : "Continuar"}
        </Button>

        {ultimo && (
          <p className="text-center text-xs text-slate-500">
            No se cobra nada ahora. Confirmamos el pedido antes de salir a retirar.
          </p>
        )}
        {!ultimo && paso > 0 && costo.total > 0 && (
          <p className="text-center text-xs text-slate-500">
            {servicioDe(borrador.tipoServicio).label}:{" "}
            <strong className="text-slate-700">{formatMoneda(costo.total)}</strong>
          </p>
        )}
      </div>
    </form>
  );
}
