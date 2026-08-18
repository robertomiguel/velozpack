"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import type { Columna } from "@/components/ui/DataTable";
import { Icon } from "@/components/ui/Icon";
import { formatCuit, formatMoneda, formatUbicacion } from "@/lib/format";
import { cuentasPorCliente } from "@/store/selectors";
import { useAppStore } from "@/store/useAppStore";
import { CONDICIONES_PAGO } from "@/types";
import type { Cliente } from "@/types";

interface Props {
  clientes: Cliente[];
  onEditar: (cliente: Cliente) => void;
  onEliminar: (cliente: Cliente) => void;
}

export function ClientesTable({ clientes, onEditar, onEliminar }: Props) {
  const tickets = useAppStore((state) => state.tickets);
  const cuentas = cuentasPorCliente(tickets, clientes);

  const cuentaDe = (id: string) => cuentas.find((c) => c.cliente.id === id);

  const columnas: Columna<Cliente>[] = [
    {
      key: "cliente",
      header: "Cliente",
      render: (cliente) => (
        <div>
          <p className="font-medium text-slate-800">{cliente.razonSocial}</p>
          <p className="text-xs text-slate-500">
            {cliente.codigo} · {formatCuit(cliente.cuit)}
          </p>
        </div>
      ),
    },
    {
      key: "contacto",
      header: "Contacto",
      render: (cliente) => (
        <div className="text-xs text-slate-600">
          <p>{cliente.contacto || "—"}</p>
          <p className="text-slate-400">{cliente.telefono || cliente.email}</p>
        </div>
      ),
    },
    {
      key: "direccion",
      header: "Domicilio",
      render: (cliente) => (
        <span className="text-xs text-slate-600">
          {formatUbicacion(cliente.direccion)}
        </span>
      ),
    },
    {
      key: "condicion",
      header: "Pago",
      render: (cliente) => (
        <div className="text-xs">
          <p className="text-slate-700">
            {CONDICIONES_PAGO.find((c) => c.value === cliente.condicionPago)?.label}
          </p>
          {cliente.descuentoPorcentaje > 0 && (
            <p className="text-slate-400">-{cliente.descuentoPorcentaje}%</p>
          )}
        </div>
      ),
    },
    {
      key: "envios",
      header: "Envíos",
      className: "text-right",
      render: (cliente) => (
        <span className="tabular-nums text-slate-600">
          {cuentaDe(cliente.id)?.envios ?? 0}
        </span>
      ),
    },
    {
      key: "saldo",
      header: "Cta. corriente",
      className: "text-right",
      render: (cliente) => {
        const cuenta = cuentaDe(cliente.id);
        const excedido = (cuenta?.disponible ?? 0) < 0;
        return (
          <span
            className={`tabular-nums ${excedido ? "font-medium text-red-600" : "text-slate-700"}`}
          >
            {formatMoneda(cuenta?.saldoCuentaCorriente ?? 0)}
          </span>
        );
      },
    },
    {
      key: "estado",
      header: "Estado",
      render: (cliente) => (
        <Badge color={cliente.activo ? "verde" : "gris"}>
          {cliente.activo ? "Activo" : "Inactivo"}
        </Badge>
      ),
    },
    {
      key: "acciones",
      header: "",
      className: "text-right",
      render: (cliente) => (
        <div className="flex justify-end gap-1">
          <Button
            variante="fantasma"
            tamano="sm"
            aria-label="Editar"
            onClick={() => onEditar(cliente)}
          >
            <Icon nombre="editar" className="size-4" />
          </Button>
          <Button
            variante="fantasma"
            tamano="sm"
            aria-label="Eliminar"
            className="text-red-500 hover:bg-red-50"
            onClick={() => onEliminar(cliente)}
          >
            <Icon nombre="eliminar" className="size-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columnas={columnas}
      filas={clientes}
      vacio={{
        titulo: "Sin clientes",
        mensaje: "Cargá tu primer cliente para poder generar envíos.",
      }}
    />
  );
}
