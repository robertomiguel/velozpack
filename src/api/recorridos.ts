import { coordenadaDe } from "@/lib/geo";
import { geocodificarUbicacion } from "@/lib/geocoding";
import {
  armarParadas,
  detallarRecorrido,
  optimizarRecorrido,
  ticketsSinUbicar,
} from "@/lib/optimizadorRecorrido";
import { calcularMatriz, calcularRuta } from "@/lib/ruteo";
import { enviosAbiertosDeCadete } from "@/store/selectors";
import type { ID, ModoOptimizacion, Recorrido, Ticket, Ubicacion } from "@/types";
import { ApiError, estado } from "./client";

/** Pausa entre consultas al geocodificador público, para no abusarlo. */
const ESPERA_GEOCODIFICADO_MS = 400;

export interface OpcionesRecorrido {
  modo: ModoOptimizacion;
  horaInicio: string;
  /** Arranca en el domicilio del cadete; si no, en el primer punto del recorrido. */
  desdeDomicilio: boolean;
}

export interface ResultadoUbicado {
  resueltos: number;
  pendientes: string[];
}

const dormir = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function ubicar(ubicacion: Ubicacion): Promise<Ubicacion | undefined> {
  if (coordenadaDe(ubicacion)) return undefined;
  const coordenada = await geocodificarUbicacion(ubicacion).catch(() => undefined);
  return coordenada ? { ...ubicacion, ...coordenada } : undefined;
}

export const recorridosApi = {
  /**
   * Busca las coordenadas de los envíos que se cargaron sin pasar por el mapa.
   * Sin esto no se puede armar la hoja de ruta de los envíos viejos.
   */
  ubicarEnvios: async (ticketIds: ID[]): Promise<ResultadoUbicado> => {
    const { tickets, parchearTicket } = estado();
    const pendientes: string[] = [];
    let resueltos = 0;

    for (const id of ticketIds) {
      const ticket = tickets.find((t) => t.id === id);
      if (!ticket) continue;

      const origen = (await ubicar(ticket.origen)) ?? ticket.origen;
      const destino = (await ubicar(ticket.destino)) ?? ticket.destino;

      if (origen !== ticket.origen || destino !== ticket.destino) {
        parchearTicket(id, { origen, destino });
      }

      if (coordenadaDe(origen) && coordenadaDe(destino)) resueltos += 1;
      else pendientes.push(ticket.numero);

      await dormir(ESPERA_GEOCODIFICADO_MS);
    }

    return { resueltos, pendientes };
  },

  /**
   * Arma la hoja de ruta del cadete: ordena retiros y entregas de sus envíos
   * abiertos y devuelve el trayecto ruteado por calle.
   */
  armar: async (cadeteId: ID, opciones: OpcionesRecorrido): Promise<Recorrido> => {
    const { empleados, clientes, tickets } = estado();

    const cadete = empleados.find((e) => e.id === cadeteId);
    if (!cadete || cadete.rol !== "cadete") throw new ApiError("Elegí un cadete.");

    const propios: Ticket[] = enviosAbiertosDeCadete(tickets, cadeteId);
    if (!propios.length) throw new ApiError("El cadete no tiene envíos en curso.");

    const paradas = armarParadas(propios, clientes);
    if (!paradas.length) {
      throw new ApiError(
        "Ninguno de los envíos tiene direcciones ubicadas en el mapa. Usá «Ubicar direcciones».",
      );
    }

    const inicio =
      (opciones.desdeDomicilio ? coordenadaDe(cadete.direccion) : undefined) ??
      paradas[0].coordenada;

    const matriz = await calcularMatriz([inicio, ...paradas.map((p) => p.coordenada)]);
    const ordenado = optimizarRecorrido(paradas, matriz, {
      modo: opciones.modo,
      horaInicio: opciones.horaInicio,
    });

    // Con el orden resuelto se traza el recorrido real: de ahí salen la polilínea
    // y los kilómetros definitivos de cada tramo.
    const ruta = await calcularRuta([inicio, ...ordenado.paradas.map((p) => p.coordenada)]);
    const detallado =
      ruta.tramos.length === ordenado.paradas.length
        ? detallarRecorrido(ordenado.paradas, ruta.tramos, opciones.horaInicio)
        : ordenado;

    return {
      cadeteId,
      inicio,
      paradas: detallado.paradas,
      distanciaKm: detallado.distanciaKm,
      duracionMin: detallado.duracionMin,
      geometria: ruta.geometria,
      motor: ruta.motor === "osrm" && matriz.motor === "osrm" ? "osrm" : "estimado",
      horaInicio: opciones.horaInicio,
      generadoEn: new Date().toISOString(),
      sinUbicar: ticketsSinUbicar(propios).map((t) => t.numero),
    };
  },
};
