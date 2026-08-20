/**
 * MapLibre GL se carga desde CDN en el momento en que se abre un mapa: no entra al
 * bundle ni se descarga en las pantallas que no lo usan. Los tiles son de
 * OpenFreeMap (OpenStreetMap), sin API key.
 *
 * Como no está instalado como paquete no hay tipos: acá se declara solo la parte
 * de la API que usa la aplicación.
 */
export const MAPLIBRE_JS_URL = "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js";
export const MAPLIBRE_CSS_URL = "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css";
export const OPEN_FREE_MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

export type ParLngLat = [number, number];

export interface EventoMapa {
  lngLat: { lat: number; lng: number };
}

export interface Limites {
  extend: (punto: ParLngLat) => Limites;
  isEmpty: () => boolean;
}

export interface FuenteGeoJSON {
  setData: (datos: unknown) => void;
}

export interface Mapa {
  on: (evento: string, manejador: (evento: EventoMapa) => void) => void;
  once: (evento: string, manejador: () => void) => void;
  remove: () => void;
  resize: () => void;
  addControl: (control: unknown, posicion?: string) => void;
  isStyleLoaded: () => boolean;
  getSource: (id: string) => FuenteGeoJSON | undefined;
  addSource: (id: string, especificacion: unknown) => void;
  removeSource: (id: string) => void;
  getLayer: (id: string) => unknown;
  addLayer: (especificacion: unknown) => void;
  removeLayer: (id: string) => void;
  fitBounds: (limites: Limites, opciones?: Record<string, unknown>) => void;
  easeTo: (opciones: Record<string, unknown>) => void;
  getCanvas: () => HTMLCanvasElement;
}

export interface Marcador {
  setLngLat: (posicion: ParLngLat) => Marcador;
  addTo: (mapa: Mapa) => Marcador;
  remove: () => void;
  getLngLat: () => { lat: number; lng: number };
  on: (evento: string, manejador: () => void) => void;
}

export interface MapLibreGl {
  Map: new (opciones: Record<string, unknown>) => Mapa;
  Marker: new (opciones?: Record<string, unknown>) => Marcador;
  NavigationControl: new (opciones?: Record<string, unknown>) => unknown;
  LngLatBounds: new () => Limites;
}

let promesa: Promise<MapLibreGl> | null = null;

/**
 * Aplica la hoja de estilos de MapLibre. Sin ella los marcadores pierden su
 * `position: absolute`, caen en flujo debajo del canvas y el contenedor los
 * recorta: el mapa se ve, el pin no.
 *
 * El selector exige `rel="stylesheet"` a propósito. Un `<link rel="preload">`
 * con el mismo href descarga el archivo pero no lo aplica, así que si contara
 * como hoja puesta nos quedaríamos sin estilos.
 */
function agregarHoja() {
  const puesta = document.querySelector(
    `link[rel="stylesheet"][href="${MAPLIBRE_CSS_URL}"]`,
  );
  if (puesta) return;
  const hoja = document.createElement("link");
  hoja.rel = "stylesheet";
  hoja.href = MAPLIBRE_CSS_URL;
  document.head.appendChild(hoja);
}

/** Carga la librería una sola vez por sesión y devuelve siempre la misma instancia. */
export function cargarMapLibre(): Promise<MapLibreGl> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("El mapa solo se puede cargar en el navegador."));
  }

  const global = window as unknown as { maplibregl?: MapLibreGl };
  if (global.maplibregl) return Promise.resolve(global.maplibregl);

  promesa ??= new Promise<MapLibreGl>((resolver, rechazar) => {
    agregarHoja();

    const existente = document.querySelector<HTMLScriptElement>(
      `script[src="${MAPLIBRE_JS_URL}"]`,
    );
    const script = existente ?? document.createElement("script");

    const alCargar = () => {
      if (global.maplibregl) resolver(global.maplibregl);
      else rechazar(new Error("MapLibre se descargó pero no quedó disponible."));
    };
    const alFallar = () => {
      promesa = null;
      rechazar(new Error("No se pudo descargar el mapa. Revisá la conexión."));
    };

    script.addEventListener("load", alCargar);
    script.addEventListener("error", alFallar);

    if (!existente) {
      script.src = MAPLIBRE_JS_URL;
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return promesa;
}
