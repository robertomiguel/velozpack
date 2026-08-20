import { ZONAS } from "@/types";
import type { Ubicacion, Zona } from "@/types";

/**
 * Sugerencia de zona a partir de las direcciones. Es una ayuda para el pedido del
 * cliente — que no debería elegir la zona porque de ella depende la tarifa: el
 * operador la confirma o la corrige antes de aprobar el envío.
 */
const LOCALIDADES: Partial<Record<Zona, string[]>> = {
  gba_norte: [
    "vicente lopez", "olivos", "florida", "munro", "san isidro", "martinez",
    "beccar", "boulogne", "acassuso", "san fernando", "tigre", "nordelta",
    "general san martin", "san martin", "villa ballester", "san miguel",
    "escobar", "garin", "pilar", "del viso", "tortuguitas", "malvinas argentinas",
  ],
  gba_oeste: [
    "moron", "castelar", "haedo", "ramos mejia", "ituzaingo", "merlo", "moreno",
    "san justo", "la matanza", "ciudadela", "lomas del mirador", "hurlingham",
    "villa tesei", "el palomar", "caseros", "san antonio de padua", "lujan",
  ],
  gba_sur: [
    "avellaneda", "sarandi", "wilde", "lanus", "lomas de zamora", "banfield",
    "temperley", "adrogue", "burzaco", "quilmes", "bernal", "berazategui",
    "florencio varela", "ezeiza", "monte grande", "san vicente", "canuelas",
    "la plata", "berisso", "ensenada",
  ],
};

const sinAcentos = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

function esCaba(ubicacion: Ubicacion): boolean {
  const localidad = sinAcentos(ubicacion.localidad);
  const provincia = sinAcentos(ubicacion.provincia);

  // Como localidad, "Buenos Aires" es la ciudad — es lo que devuelve el
  // geocodificador para CABA. Como provincia, en cambio, abarca el conurbano y
  // el interior bonaerense, así que ahí no alcanza.
  if (["caba", "capital federal", "buenos aires"].includes(localidad)) return true;
  if (localidad.includes("ciudad autonoma")) return true;
  return (
    ["caba", "capital federal"].includes(provincia) ||
    provincia.includes("ciudad autonoma")
  );
}

function zonaDe(ubicacion: Ubicacion): Zona {
  if (esCaba(ubicacion)) return "caba";
  const localidad = sinAcentos(ubicacion.localidad);
  for (const [zona, localidades] of Object.entries(LOCALIDADES)) {
    if (localidades.some((conocida) => localidad.includes(conocida))) {
      return zona as Zona;
    }
  }
  // Partido bonaerense que no está en las listas, u otra provincia: lo resuelve
  // el operador. "interior" es el supuesto conservador para el precio.
  return "interior";
}

/** De los dos extremos manda el más lejano: es el que determina la tarifa. */
export function zonaSugerida(origen: Ubicacion, destino: Ubicacion): Zona {
  const zonas = [zonaDe(origen), zonaDe(destino)];
  if (zonas.includes("interior")) return "interior";
  const fueraDeCaba = zonas.find((zona) => zona !== "caba");
  return fueraDeCaba ?? "caba";
}

export function etiquetaZona(zona: Zona): string {
  return ZONAS.find((z) => z.value === zona)?.label ?? zona;
}
