"use client";

import { useMemo } from "react";
import { BotonSalir } from "@/components/auth/BotonSalir";
import { UbicacionResumen } from "@/components/tickets/UbicacionResumen";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCuit, formatFecha, formatMoneda } from "@/lib/format";
import { cuentasPorCliente } from "@/store/selectors";
import { useAppStore } from "@/store/useAppStore";
import { CONDICIONES_IVA, TIPOS_CLIENTE } from "@/types";

export function PortalPerfil() {
  const sesion = useAppStore((state) => state.sesion);
  const clientes = useAppStore((state) => state.clientes);
  const tickets = useAppStore((state) => state.tickets);
  const usuarios = useAppStore((state) => state.usuarios);

  const cliente = clientes.find((c) => c.id === sesion?.clienteId);
  const cuenta = useMemo(
    () => cuentasPorCliente(tickets, clientes).find((c) => c.cliente.id === cliente?.id),
    [tickets, clientes, cliente?.id],
  );
  const usuario = usuarios.find((u) => u.id === sesion?.usuarioId);

  if (!cliente) {
    return (
      <Card>
        <EmptyState titulo="No encontramos tu cuenta" />
      </Card>
    );
  }

  const fiscales = [
    { label: "Razón social", valor: cliente.razonSocial },
    { label: "CUIT", valor: formatCuit(cliente.cuit) },
    {
      label: "Condición IVA",
      valor:
        CONDICIONES_IVA.find((c) => c.value === cliente.condicionIva)?.label ?? "—",
    },
    {
      label: "Tipo",
      valor: TIPOS_CLIENTE.find((t) => t.value === cliente.tipo)?.label ?? "—",
    },
    { label: "Cliente desde", valor: formatFecha(cliente.fechaAlta) },
    { label: "Código", valor: cliente.codigo },
  ];

  const contacto = [
    { label: "Contacto", valor: cliente.contacto },
    { label: "Teléfono", valor: cliente.telefono },
    { label: "Correo", valor: cliente.email },
  ];

  const enCuentaCorriente = cliente.condicionPago === "cuenta_corriente";

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          {cliente.nombreFantasia || cliente.razonSocial}
        </h1>
        <p className="text-sm text-slate-500">
          Ingresaste como <code className="font-mono">{usuario?.usuario}</code>
        </p>
      </div>

      <Card titulo="Cuenta corriente">
        {enCuentaCorriente ? (
          <>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Saldo</dt>
                <dd className="tabular-nums text-slate-800">
                  {formatMoneda(cuenta?.saldoCuentaCorriente ?? 0)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Límite</dt>
                <dd className="tabular-nums text-slate-800">
                  {formatMoneda(cliente.limiteCredito)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-slate-100 pt-2">
                <dt className="font-medium text-slate-700">Disponible</dt>
                <dd
                  className={`font-semibold tabular-nums ${
                    (cuenta?.disponible ?? 0) > 0 ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {formatMoneda(cuenta?.disponible ?? 0)}
                </dd>
              </div>
            </dl>
            {cliente.descuentoPorcentaje > 0 && (
              <p className="mt-3 border-t border-dashed border-slate-200 pt-3 text-sm text-slate-600">
                Tenés un <strong>{cliente.descuentoPorcentaje}% de descuento</strong>{" "}
                comercial, ya aplicado en cada envío.
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-slate-600">
            Tu cuenta opera <strong>al contado</strong>: cada envío se abona en el
            momento del retiro.
          </p>
        )}
      </Card>

      <Card
        titulo="Datos fiscales"
        acciones={
          <Badge color={cliente.activo ? "verde" : "rojo"}>
            {cliente.activo ? "Activa" : "Inactiva"}
          </Badge>
        }
      >
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
          {fiscales.map((dato) => (
            <div key={dato.label}>
              <dt className="text-xs text-slate-500">{dato.label}</dt>
              <dd className="text-sm text-slate-800">{dato.valor}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card titulo="Contacto">
        <dl className="space-y-3">
          {contacto.map((dato) => (
            <div key={dato.label}>
              <dt className="text-xs text-slate-500">{dato.label}</dt>
              <dd className="break-words text-sm text-slate-800">{dato.valor}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card titulo="Domicilio">
        <UbicacionResumen titulo="Dirección fiscal" ubicacion={cliente.direccion} />
      </Card>

      <p className="text-xs text-slate-500">
        Para modificar estos datos escribinos: los cambia el equipo de administración.
      </p>

      <BotonSalir className="min-h-11 w-full rounded-lg bg-white text-sm font-medium text-red-600 shadow-sm ring-1 ring-inset ring-red-200 hover:bg-red-50">
        Cerrar sesión
      </BotonSalir>
    </div>
  );
}
