export type ID = string;

/** Zonas operativas usadas para tarifar un envío. */
export type Zona = "caba" | "gba_norte" | "gba_oeste" | "gba_sur" | "interior";

export const ZONAS: { value: Zona; label: string }[] = [
  { value: "caba", label: "CABA" },
  { value: "gba_norte", label: "GBA Norte" },
  { value: "gba_oeste", label: "GBA Oeste" },
  { value: "gba_sur", label: "GBA Sur" },
  { value: "interior", label: "Interior" },
];

/** Dirección + datos de contacto en el punto. Se usa en clientes, empleados y tickets. */
export interface Ubicacion {
  calle: string;
  numero: string;
  piso?: string;
  depto?: string;
  localidad: string;
  provincia: string;
  codigoPostal?: string;
  referencia?: string;
  contacto?: string;
  telefono?: string;
  lat?: number;
  lng?: number;
}

export const UBICACION_VACIA: Ubicacion = {
  calle: "",
  numero: "",
  piso: "",
  depto: "",
  localidad: "",
  provincia: "Buenos Aires",
  codigoPostal: "",
  referencia: "",
  contacto: "",
  telefono: "",
};

export interface Opcion<T extends string = string> {
  value: T;
  label: string;
}
