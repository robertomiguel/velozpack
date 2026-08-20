import {
  ESTADOS_ABIERTOS,
  PESO_PRIORIDAD,
  retornoPendiente,
  ubicacionDeRetorno,
} from "@/types";
import type {
  Cliente,
  ModoOptimizacion,
  Parada,
  ParadaRuteada,
  Ticket,
} from "@/types";
import { coordenadaDe } from "./geo";
import type { MatrizViaje, Tramo } from "./ruteo";

/** Minutos que se pierden en cada punto entre estacionar, subir y firmar. */
export const MINUTOS_POR_PARADA = 6;

/** Cuánto se castiga cada minuto de demora sobre el horario comprometido. */
const PENALIZACION_DEMORA = 3;

/** Tope de pasadas de mejora; con hojas de ruta reales nunca se llega. */
const MAX_PASADAS = 20;

export interface OpcionesOptimizacion {
  modo: ModoOptimizacion;
  horaInicio: string;
  minutosPorParada?: number;
}

export interface ResultadoOptimizacion {
  paradas: ParadaRuteada[];
  distanciaKm: number;
  /** Tiempo total del recorrido: viaje + minutos de cada parada. */
  duracionMin: number;
}

/**
 * Arma los puntos que el cadete tiene que visitar. Un envío aporta dos paradas
 * (retiro y entrega), salvo que ya lo haya retirado: en ese caso queda solo la
 * entrega. Se descartan los envíos sin coordenadas — el llamador los informa aparte.
 */
export function armarParadas(tickets: Ticket[], clientes: Cliente[]): Parada[] {
  const paradas: Parada[] = [];

  for (const ticket of tickets) {
    const abierto = ESTADOS_ABIERTOS.includes(ticket.estado);
    const conRetorno = retornoPendiente(ticket);
    if (!abierto && !conRetorno) continue;

    const cliente = clientes.find((c) => c.id === ticket.clienteId);
    const comunes = {
      ticketId: ticket.id,
      numero: ticket.numero,
      prioridad: ticket.prioridad,
      cliente: cliente?.nombreFantasia || cliente?.razonSocial || "—",
      descripcion: ticket.descripcion,
      bultos: ticket.bultos,
      pesoKg: ticket.pesoKg,
    };

    const yaRetirado = ticket.estado === "retirado" || ticket.estado === "en_transito";
    const origen = coordenadaDe(ticket.origen);
    const destino = coordenadaDe(ticket.destino);

    if (abierto && !yaRetirado && origen) {
      paradas.push({
        ...comunes,
        id: `${ticket.id}:retiro`,
        tipo: "retiro",
        ubicacion: ticket.origen,
        coordenada: origen,
        comprometidoEn: ticket.fechaRetiro,
      });
    }
    if (abierto && destino) {
      paradas.push({
        ...comunes,
        id: `${ticket.id}:entrega`,
        tipo: "entrega",
        ubicacion: ticket.destino,
        coordenada: destino,
        comprometidoEn: ticket.fechaEntregaEstimada,
      });
    }
    // El retorno es una parada más del recorrido, no un trámite aparte. Cae en el
    // retiro salvo que el cliente haya pedido que vuelva a otra dirección.
    const puntoRetorno = ubicacionDeRetorno(ticket);
    const coordenadaRetorno = coordenadaDe(puntoRetorno);
    if (conRetorno && coordenadaRetorno) {
      paradas.push({
        ...comunes,
        id: `${ticket.id}:retorno`,
        tipo: "retorno",
        ubicacion: puntoRetorno,
        coordenada: coordenadaRetorno,
      });
    }
  }

  return paradas;
}

/** Envíos abiertos a los que les falta ubicar el retiro o la entrega. */
export function ticketsSinUbicar(tickets: Ticket[]): Ticket[] {
  return tickets.filter((ticket) => {
    const abierto = ESTADOS_ABIERTOS.includes(ticket.estado);
    const conRetorno = retornoPendiente(ticket);
    if (!abierto && !conRetorno) return false;

    const faltaOrigen = !coordenadaDe(ticket.origen);
    const faltaDestino = !coordenadaDe(ticket.destino);
    const yaRetirado = ticket.estado === "retirado" || ticket.estado === "en_transito";

    if (conRetorno && !coordenadaDe(ubicacionDeRetorno(ticket))) return true;
    if (!abierto) return false;
    return faltaDestino || (!yaRetirado && faltaOrigen);
  });
}

/**
 * Encadena las paradas ya ordenadas: acumula kilómetros, calcula la hora de llegada
 * a cada punto y cuánto se pasa del horario comprometido. `tramos[i]` es el viaje
 * desde el punto anterior hasta `paradas[i]`.
 */
export function detallarRecorrido(
  paradas: Parada[],
  tramos: Tramo[],
  horaInicio: string,
  minutosPorParada = MINUTOS_POR_PARADA,
): ResultadoOptimizacion {
  const inicioMs = new Date(horaInicio).getTime();
  let minutos = 0;
  let km = 0;

  const ruteadas = paradas.map((parada, orden) => {
    const { distanciaKm = 0, duracionMin = 0 } = tramos[orden] ?? {};
    minutos += duracionMin;
    km += distanciaKm;

    const llegadaMs = inicioMs + minutos * 60_000;
    const comprometidoMs = parada.comprometidoEn
      ? new Date(parada.comprometidoEn).getTime()
      : Number.NaN;

    minutos += minutosPorParada;

    return {
      ...parada,
      orden: orden + 1,
      distanciaTramoKm: distanciaKm,
      duracionTramoMin: duracionMin,
      distanciaAcumuladaKm: km,
      llegadaEstimada: new Date(llegadaMs).toISOString(),
      demoraMin: Number.isNaN(comprometidoMs)
        ? 0
        : Math.max(0, (llegadaMs - comprometidoMs) / 60_000),
    } satisfies ParadaRuteada;
  });

  return { paradas: ruteadas, distanciaKm: km, duracionMin: minutos };
}

/**
 * Ordena las paradas de un cadete.
 *
 * En modo "distancia" busca el recorrido más corto. En modo "prioridad" minimiza
 * el momento en que cada envío queda entregado, ponderado por su urgencia: una
 * entrega de prioridad alta "cuesta" cuatro veces más que una baja por cada minuto
 * que espera, así que el recorrido se estira si con eso llega antes. Además penaliza
 * llegar tarde al horario comprometido.
 *
 * En los dos modos se respeta que el retiro de un envío vaya antes que su entrega.
 *
 * La matriz incluye el punto de partida en el índice 0; la parada `i` está en `i + 1`.
 */
export function optimizarRecorrido(
  paradas: Parada[],
  matriz: MatrizViaje,
  opciones: OpcionesOptimizacion,
): ResultadoOptimizacion {
  const { modo, horaInicio } = opciones;
  const minutosPorParada = opciones.minutosPorParada ?? MINUTOS_POR_PARADA;
  const inicioMs = new Date(horaInicio).getTime();

  const peso = (parada: Parada) =>
    modo === "distancia" ? 1 : PESO_PRIORIDAD[parada.prioridad];

  const posicionPorId = new Map<string, number>();
  paradas.forEach((parada, indice) => posicionPorId.set(parada.id, indice));

  /**
   * Parada que tiene que ir antes que ésta: no se entrega lo que no se retiró, ni
   * se vuelve al origen antes de haber pasado por la entrega.
   */
  const dependencia = (indice: number): number | undefined => {
    const parada = paradas[indice];
    if (parada.tipo === "entrega") return posicionPorId.get(`${parada.ticketId}:retiro`);
    if (parada.tipo === "retorno") {
      return (
        posicionPorId.get(`${parada.ticketId}:entrega`) ??
        posicionPorId.get(`${parada.ticketId}:retiro`)
      );
    }
    return undefined;
  };

  const factible = (secuencia: number[]) => {
    const posicion = new Map<number, number>();
    secuencia.forEach((indice, orden) => posicion.set(indice, orden));
    return secuencia.every((indice, orden) => {
      const previa = dependencia(indice);
      return previa === undefined || (posicion.get(previa) ?? -1) < orden;
    });
  };

  const simular = (secuencia: number[]): ResultadoOptimizacion => {
    let anterior = 0;
    const tramos = secuencia.map((indice) => {
      const tramo = {
        distanciaKm: matriz.distanciasKm[anterior][indice + 1],
        duracionMin: matriz.duracionesMin[anterior][indice + 1],
      };
      anterior = indice + 1;
      return tramo;
    });

    return detallarRecorrido(
      secuencia.map((indice) => paradas[indice]),
      tramos,
      horaInicio,
      minutosPorParada,
    );
  };

  const costo = (resultado: ResultadoOptimizacion): number => {
    if (modo === "distancia") return resultado.distanciaKm;

    let total = resultado.duracionMin;
    for (const parada of resultado.paradas) {
      const minutosDesdeElInicio =
        (new Date(parada.llegadaEstimada).getTime() - inicioMs) / 60_000;
      if (parada.tipo === "entrega") {
        total += peso(parada) * minutosDesdeElInicio;
      }
      total += peso(parada) * PENALIZACION_DEMORA * parada.demoraMin;
    }
    return total;
  };

  // 1) Construcción: en cada paso elige la parada disponible más barata en tiempo,
  //    dividido por su peso, así las urgentes ganan aunque queden un poco más lejos.
  const construir = (): number[] => {
    const pendientes = new Set(paradas.map((_, indice) => indice));
    const secuencia: number[] = [];
    let actual = 0;

    while (pendientes.size) {
      let elegida: number | undefined;
      let mejorCosto = Number.POSITIVE_INFINITY;

      for (const indice of pendientes) {
        const previa = dependencia(indice);
        if (previa !== undefined && pendientes.has(previa)) continue;

        const parada = paradas[indice];
        const candidato = matriz.duracionesMin[actual][indice + 1] / peso(parada);
        if (candidato < mejorCosto) {
          mejorCosto = candidato;
          elegida = indice;
        }
      }

      if (elegida === undefined) break;
      secuencia.push(elegida);
      pendientes.delete(elegida);
      actual = elegida + 1;
    }

    return secuencia;
  };

  // 2) Mejora local: mover una parada de lugar o intercambiar dos, mientras baje el costo.
  let secuencia = construir();
  let resultado = simular(secuencia);
  let mejorCosto = costo(resultado);

  for (let pasada = 0; pasada < MAX_PASADAS; pasada += 1) {
    let mejoro = false;

    for (let i = 0; i < secuencia.length && !mejoro; i += 1) {
      for (let j = 0; j < secuencia.length && !mejoro; j += 1) {
        if (i === j) continue;

        const movida = [...secuencia];
        movida.splice(j, 0, ...movida.splice(i, 1));

        const permutada = [...secuencia];
        [permutada[i], permutada[j]] = [permutada[j], permutada[i]];

        for (const candidata of [movida, permutada]) {
          if (!factible(candidata)) continue;
          const simulada = simular(candidata);
          const candidato = costo(simulada);
          if (candidato < mejorCosto - 1e-9) {
            secuencia = candidata;
            resultado = simulada;
            mejorCosto = candidato;
            mejoro = true;
            break;
          }
        }
      }
    }

    if (!mejoro) break;
  }

  return resultado;
}
