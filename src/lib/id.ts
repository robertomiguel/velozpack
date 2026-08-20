/** Generador de ids simple para el MVP (en producción lo asigna la base de datos). */
export function createId(prefijo = "id"): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefijo}_${Date.now().toString(36)}${random}`;
}

/** Sin caracteres que se confundan al dictarlos por teléfono (0/O, 1/I/L). */
const ALFABETO_CODIGO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/**
 * Código público de seguimiento. No se deriva del número de envío: quien lo
 * tiene puede ver el estado sin ingresar, así que no debe poder adivinarse
 * probando correlativos.
 */
export function createCodigoSeguimiento(largo = 8): string {
  const bytes = new Uint8Array(largo);
  globalThis.crypto.getRandomValues(bytes);
  const cuerpo = Array.from(
    bytes,
    (byte) => ALFABETO_CODIGO[byte % ALFABETO_CODIGO.length],
  ).join("");
  return `VP-${cuerpo}`;
}

/** Normaliza lo que tipea la gente: minúsculas, espacios y guiones sueltos. */
export function normalizarCodigo(codigo: string): string {
  const limpio = codigo.trim().toUpperCase().replace(/[\s-]/g, "");
  const cuerpo = limpio.startsWith("VP") ? limpio.slice(2) : limpio;
  return `VP-${cuerpo}`;
}
