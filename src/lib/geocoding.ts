import type { Coordenada, Ubicacion } from "@/types";
import { CENTRO_DEFECTO, textoDireccion } from "./geo";

/**
 * Geocodificación contra Photon (OpenStreetMap): busca direcciones por texto y
 * resuelve la dirección de un punto del mapa. Es un servicio público y gratuito,
 * pensado para autocompletado; si algún día hace falta más volumen, alcanza con
 * cambiar `PHOTON_URL` por una instancia propia — el resto del código no cambia.
 */
const PHOTON_URL = "https://photon.komoot.io";

const TIEMPO_LIMITE_MS = 10_000;

/** Cuánto pesa la cercanía frente al parecido del texto (0 a 1). */
const SESGO_CERCANIA = 0.9;

export class GeoError extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "GeoError";
  }
}

/** Los campos de dirección que aporta el geocodificador. */
export interface DireccionGeocodificada {
  etiqueta: string;
  detalle: string;
  calle: string;
  numero: string;
  localidad: string;
  provincia: string;
  codigoPostal: string;
  coordenada: Coordenada;
}

export interface SugerenciaDireccion extends DireccionGeocodificada {
  id: string;
}

interface PropiedadesPhoton {
  name?: string;
  street?: string;
  housenumber?: string;
  postcode?: string;
  city?: string;
  district?: string;
  county?: string;
  state?: string;
  country?: string;
  osm_id?: number;
  osm_type?: string;
}

interface FeaturePhoton {
  geometry?: { coordinates?: [number, number] };
  properties?: PropiedadesPhoton;
}

const cacheBusquedas = new Map<string, SugerenciaDireccion[]>();

/**
 * "CABA" no figura en OpenStreetMap: la ciudad se llama Buenos Aires. Sin esta
 * traducción el buscador se va a cualquier Lavalle 1290 del país.
 */
function normalizar(consulta: string): string {
  return consulta.replace(/\bC\.?A\.?B\.?A\.?(?=\s|,|$)/gi, "Buenos Aires");
}

async function pedir(url: string, signal?: AbortSignal): Promise<unknown> {
  let respuesta: Response;
  try {
    respuesta = await fetch(url, {
      signal: signal ?? AbortSignal.timeout(TIEMPO_LIMITE_MS),
    });
  } catch (problema) {
    if (problema instanceof DOMException && problema.name === "AbortError") throw problema;
    throw new GeoError("No se pudo contactar el servicio de direcciones.");
  }
  if (!respuesta.ok) {
    throw new GeoError(`El servicio de direcciones respondió ${respuesta.status}.`);
  }
  return respuesta.json();
}

function aDireccion(feature: FeaturePhoton): DireccionGeocodificada | undefined {
  const coordenadas = feature.geometry?.coordinates;
  if (!coordenadas || coordenadas.length < 2) return undefined;

  const props = feature.properties ?? {};
  // En un POI `name` es el nombre del lugar y `street` la calle; en una dirección
  // suelta Photon devuelve la calle en `name`.
  const calle = props.street || props.name || "";
  const localidad = props.city || props.district || props.county || "";
  const numero = props.housenumber ?? "";

  const etiqueta = [[calle, numero].filter(Boolean).join(" "), props.name]
    .filter((parte, indice, todas) => parte && todas.indexOf(parte) === indice)
    .join(" · ");

  return {
    etiqueta: etiqueta || localidad || "Punto sin nombre",
    detalle: [localidad, props.state, props.postcode].filter(Boolean).join(", "),
    calle,
    numero,
    localidad,
    provincia: props.state ?? "",
    codigoPostal: props.postcode ?? "",
    coordenada: { lat: coordenadas[1], lng: coordenadas[0] },
  };
}

function features(datos: unknown): FeaturePhoton[] {
  const coleccion = datos as { features?: FeaturePhoton[] } | null;
  return Array.isArray(coleccion?.features) ? coleccion.features : [];
}

export interface OpcionesBusqueda {
  /** Sesga los resultados hacia esta zona (por defecto, Buenos Aires). */
  cerca?: Coordenada;
  limite?: number;
  signal?: AbortSignal;
}

/** Busca direcciones por texto libre, para el autocompletado del selector. */
export async function buscarDirecciones(
  texto: string,
  opciones: OpcionesBusqueda = {},
): Promise<SugerenciaDireccion[]> {
  const consulta = texto.trim();
  if (consulta.length < 3) return [];

  const { cerca = CENTRO_DEFECTO, limite = 6, signal } = opciones;
  const clave = `${consulta.toLowerCase()}|${limite}`;
  const cacheado = cacheBusquedas.get(clave);
  if (cacheado) return cacheado;

  const url =
    `${PHOTON_URL}/api?q=${encodeURIComponent(normalizar(consulta))}` +
    `&lang=default&limit=${limite}&lat=${cerca.lat}&lon=${cerca.lng}` +
    `&location_bias_scale=${SESGO_CERCANIA}`;

  const sugerencias = features(await pedir(url, signal))
    .map((feature, indice) => {
      const direccion = aDireccion(feature);
      if (!direccion) return undefined;
      const props = feature.properties ?? {};
      return {
        ...direccion,
        id: `${props.osm_type ?? "x"}${props.osm_id ?? indice}`,
      } satisfies SugerenciaDireccion;
    })
    .filter((sugerencia): sugerencia is SugerenciaDireccion => !!sugerencia);

  cacheBusquedas.set(clave, sugerencias);
  return sugerencias;
}

/** Resuelve la dirección del punto que se marcó en el mapa. */
export async function direccionDeCoordenada(
  coordenada: Coordenada,
  signal?: AbortSignal,
): Promise<DireccionGeocodificada | undefined> {
  const url = `${PHOTON_URL}/reverse?lat=${coordenada.lat}&lon=${coordenada.lng}&lang=default&limit=1`;
  const [primera] = features(await pedir(url, signal));
  const direccion = primera ? aDireccion(primera) : undefined;
  // El punto marcado manda: la respuesta solo aporta el texto de la calle.
  return direccion ? { ...direccion, coordenada } : undefined;
}

/** Busca las coordenadas de una dirección ya cargada a mano. */
export async function geocodificarUbicacion(
  ubicacion: Ubicacion,
  signal?: AbortSignal,
): Promise<Coordenada | undefined> {
  const [mejor] = await buscarDirecciones(textoDireccion(ubicacion), {
    limite: 1,
    signal,
  });
  return mejor?.coordenada;
}

/**
 * Vuelca sobre la ubicación los campos que resolvió el geocodificador y conserva
 * lo que solo sabe el operador (piso, depto, contacto, referencia).
 */
export function aplicarDireccion(
  actual: Ubicacion,
  direccion: DireccionGeocodificada,
): Ubicacion {
  return {
    ...actual,
    calle: direccion.calle || actual.calle,
    numero: direccion.numero || actual.numero,
    localidad: direccion.localidad || actual.localidad,
    provincia: direccion.provincia || actual.provincia,
    codigoPostal: direccion.codigoPostal || actual.codigoPostal,
    lat: direccion.coordenada.lat,
    lng: direccion.coordenada.lng,
  };
}
