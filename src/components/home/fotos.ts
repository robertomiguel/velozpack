/**
 * Fotografías de la home. Son de Unsplash y se sirven desde su CDN — el único
 * origen remoto habilitado en `next.config.ts`.
 */
export interface Foto {
  /** Ruta del CDN, sin parámetros: `next/image` arma los suyos. */
  src: string;
  alt: string;
}

const cdn = (id: string): string => `https://images.unsplash.com/photo-${id}`;

export const FOTOS: Record<
  "cadete" | "camioneta" | "bicicleta" | "moto",
  Foto
> = {
  cadete: {
    src: cdn("1727890193720-c1f19c60e966"),
    alt: "Cadete de campera naranja cruzando la ciudad en moto, de noche",
  },
  camioneta: {
    src: cdn("1612630741022-b29ec17d013d"),
    alt: "Repartidor cargando cajas en una camioneta naranja",
  },
  bicicleta: {
    src: cdn("1631798266508-34b3cdcb6509"),
    alt: "Mensajero en bicicleta entre edificios, a contraluz del atardecer",
  },
  moto: {
    src: cdn("1617347454431-f49d7ff5c3b1"),
    alt: "Moto de reparto con baúl, en movimiento por una avenida de noche",
  },
};
