import type { Ubicacion } from "@/types";

const moneda = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

const numero = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });

export function formatMoneda(valor: number): string {
  return moneda.format(Number.isFinite(valor) ? valor : 0);
}

export function formatNumero(valor: number): string {
  return numero.format(Number.isFinite(valor) ? valor : 0);
}

export function formatKm(km: number): string {
  return `${numero.format(Number.isFinite(km) ? km : 0)} km`;
}

/** Minutos → "45 min" o "2 h 15 min". */
export function formatDuracion(minutos: number): string {
  const total = Math.max(0, Math.round(Number.isFinite(minutos) ? minutos : 0));
  const horas = Math.floor(total / 60);
  const resto = total % 60;
  if (!horas) return `${resto} min`;
  return resto ? `${horas} h ${resto} min` : `${horas} h`;
}

export function formatHora(iso?: string): string {
  if (!iso) return "—";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "—";
  return fecha.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
}

export function formatFecha(iso?: string): string {
  if (!iso) return "—";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "—";
  return fecha.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatFechaHora(iso?: string): string {
  if (!iso) return "—";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "—";
  return fecha.toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Convierte un ISO a el formato que espera <input type="datetime-local">. */
export function toInputDateTime(iso?: string): string {
  if (!iso) return "";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  const offset = fecha.getTimezoneOffset() * 60000;
  return new Date(fecha.getTime() - offset).toISOString().slice(0, 16);
}

export function fromInputDateTime(valor: string): string {
  if (!valor) return "";
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? "" : fecha.toISOString();
}

export function toInputDate(iso?: string): string {
  return iso ? iso.slice(0, 10) : "";
}

export function formatUbicacion(ubicacion: Ubicacion): string {
  const altura = [ubicacion.calle, ubicacion.numero].filter(Boolean).join(" ");
  const piso = [ubicacion.piso, ubicacion.depto].filter(Boolean).join(" ");
  return [altura, piso, ubicacion.localidad].filter(Boolean).join(", ");
}

export function formatCuit(cuit: string): string {
  const limpio = cuit.replace(/\D/g, "");
  if (limpio.length !== 11) return cuit;
  return `${limpio.slice(0, 2)}-${limpio.slice(2, 10)}-${limpio.slice(10)}`;
}

export function iniciales(texto: string): string {
  return texto
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? "")
    .join("");
}

/** Redondea a 2 decimales evitando los artefactos de punto flotante. */
export function redondear(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}
