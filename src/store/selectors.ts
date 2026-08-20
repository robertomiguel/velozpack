import { margenTicket } from "@/lib/tarifas";
import { ESTADOS_ABIERTOS, retornoPendiente } from "@/types";
import type {
  Cliente,
  Empleado,
  EstadoTicket,
  ID,
  LiquidacionCadete,
  PeriodoLiquidacion,
  Ticket,
} from "@/types";

export function esMismoDia(iso: string, referencia = new Date()): boolean {
  const fecha = new Date(iso);
  return (
    fecha.getFullYear() === referencia.getFullYear() &&
    fecha.getMonth() === referencia.getMonth() &&
    fecha.getDate() === referencia.getDate()
  );
}

export function cadetesActivos(empleados: Empleado[]): Empleado[] {
  return empleados.filter((e) => e.rol === "cadete" && e.estado === "activo");
}

export function buscarEmpleado(empleados: Empleado[], id?: ID) {
  return id ? empleados.find((e) => e.id === id) : undefined;
}

export function buscarCliente(clientes: Cliente[], id?: ID) {
  return id ? clientes.find((c) => c.id === id) : undefined;
}

export function nombreCliente(clientes: Cliente[], id?: ID): string {
  const cliente = buscarCliente(clientes, id);
  return cliente?.nombreFantasia || cliente?.razonSocial || "—";
}

/**
 * Todo lo que el cadete tiene por hacer: los envíos abiertos más los que ya
 * cerró pero le dejaron un retorno pendiente al origen.
 */
export function tareasDeCadete(tickets: Ticket[], cadeteId?: ID): Ticket[] {
  if (!cadeteId) return [];
  return tickets
    .filter(
      (t) =>
        t.cadeteId === cadeteId &&
        (ESTADOS_ABIERTOS.includes(t.estado) || retornoPendiente(t)),
    )
    .sort((a, b) => a.fechaRetiro.localeCompare(b.fechaRetiro));
}

/** Envíos que el cadete todavía tiene que recorrer. */
export function enviosAbiertosDeCadete(tickets: Ticket[], cadeteId?: ID): Ticket[] {
  if (!cadeteId) return [];
  return tickets
    .filter((t) => t.cadeteId === cadeteId && ESTADOS_ABIERTOS.includes(t.estado))
    .sort((a, b) => a.fechaRetiro.localeCompare(b.fechaRetiro));
}

export interface ResumenOperativo {
  totalEnvios: number;
  enviosHoy: number;
  abiertos: number;
  entregados: number;
  pendientesAsignar: number;
  aConfirmar: number;
  incidencias: number;
  facturado: number;
  comisiones: number;
  margen: number;
  ticketPromedio: number;
  porEstado: Record<EstadoTicket, number>;
}

export function resumenOperativo(tickets: Ticket[]): ResumenOperativo {
  const porEstado = {
    a_confirmar: 0,
    pendiente: 0,
    asignado: 0,
    retirado: 0,
    en_transito: 0,
    entregado: 0,
    no_entregado: 0,
    cancelado: 0,
  } satisfies Record<EstadoTicket, number>;

  let facturado = 0;
  let comisiones = 0;
  let margen = 0;
  let enviosHoy = 0;
  let facturables = 0;

  for (const ticket of tickets) {
    porEstado[ticket.estado] += 1;
    if (esMismoDia(ticket.fechaRetiro)) enviosHoy += 1;
    if (ticket.estado !== "cancelado" && ticket.estado !== "a_confirmar") {
      facturado += ticket.costo.total;
      comisiones += ticket.costo.comisionCadete;
      margen += margenTicket(ticket.costo);
      facturables += 1;
    }
  }

  const abiertos = ESTADOS_ABIERTOS.reduce(
    (total, estado) => total + porEstado[estado],
    0,
  );

  return {
    totalEnvios: tickets.length,
    enviosHoy,
    abiertos,
    entregados: porEstado.entregado,
    pendientesAsignar: porEstado.pendiente,
    aConfirmar: porEstado.a_confirmar,
    incidencias: porEstado.no_entregado,
    facturado,
    comisiones,
    margen,
    ticketPromedio: facturables ? facturado / facturables : 0,
    porEstado,
  };
}

function dentroDelPeriodo(iso: string, periodo: PeriodoLiquidacion): boolean {
  if (periodo === "todo") return true;
  const fecha = new Date(iso);
  const hoy = new Date();
  const referencia = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  if (periodo === "mes_anterior") referencia.setMonth(referencia.getMonth() - 1);
  return (
    fecha.getFullYear() === referencia.getFullYear() &&
    fecha.getMonth() === referencia.getMonth()
  );
}

/** Liquidación de comisiones por cadete para el período elegido. */
export function liquidacionesPorCadete(
  tickets: Ticket[],
  empleados: Empleado[],
  periodo: PeriodoLiquidacion,
): LiquidacionCadete[] {
  const cadetes = empleados.filter((e) => e.rol === "cadete");

  return cadetes
    .map((cadete) => {
      const propios = tickets.filter(
        (t) =>
          t.cadeteId === cadete.id &&
          t.estado !== "cancelado" &&
          dentroDelPeriodo(t.fechaRetiro, periodo),
      );

      const facturado = propios.reduce((total, t) => total + t.costo.total, 0);
      const comision = propios.reduce(
        (total, t) => total + t.costo.comisionCadete,
        0,
      );
      const aRendir = propios
        .filter(
          (t) =>
            t.estado === "entregado" &&
            (t.formaPago === "efectivo_origen" ||
              t.formaPago === "efectivo_destino"),
        )
        .reduce((total, t) => total + t.costo.total, 0);

      return {
        cadeteId: cadete.id,
        cadete: `${cadete.apellido}, ${cadete.nombre}`,
        envios: propios.length,
        entregados: propios.filter((t) => t.estado === "entregado").length,
        facturado,
        comision,
        aRendir,
      } satisfies LiquidacionCadete;
    })
    .sort((a, b) => b.comision - a.comision);
}

export interface CuentaCliente {
  cliente: Cliente;
  envios: number;
  facturado: number;
  saldoCuentaCorriente: number;
  disponible: number;
}

/** Saldo en cuenta corriente = envíos no cancelados facturados a cuenta. */
export function cuentasPorCliente(
  tickets: Ticket[],
  clientes: Cliente[],
): CuentaCliente[] {
  return clientes
    .map((cliente) => {
      const propios = tickets.filter(
        (t) => t.clienteId === cliente.id && t.estado !== "cancelado",
      );
      const facturado = propios.reduce((total, t) => total + t.costo.total, 0);
      const saldoCuentaCorriente = propios
        .filter((t) => t.formaPago === "cuenta_corriente")
        .reduce((total, t) => total + t.costo.total, 0);

      return {
        cliente,
        envios: propios.length,
        facturado,
        saldoCuentaCorriente,
        disponible: cliente.limiteCredito - saldoCuentaCorriente,
      };
    })
    .sort((a, b) => b.facturado - a.facturado);
}
