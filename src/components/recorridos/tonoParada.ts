import type { TonoPunto } from "@/components/mapa/MapaRuta";
import type { ParadaRuteada, TipoParada } from "@/types";

const TONOS: Record<TipoParada, TonoPunto> = {
  retiro: "azul",
  entrega: "marca",
  retorno: "violeta",
};

/** Color del globo en el mapa: rojo si llega tarde, si no el del tipo de parada. */
export function tonoDeParada(parada: ParadaRuteada): TonoPunto {
  return parada.demoraMin > 1 ? "rojo" : TONOS[parada.tipo];
}
