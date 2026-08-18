/** Generador de ids simple para el MVP (en producción lo asigna la base de datos). */
export function createId(prefijo = "id"): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefijo}_${Date.now().toString(36)}${random}`;
}
