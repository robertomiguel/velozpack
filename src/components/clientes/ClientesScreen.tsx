"use client";

import { useMemo, useState } from "react";
import { ApiError, clientesApi } from "@/api";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { StatCard } from "@/components/ui/StatCard";
import { formatMoneda } from "@/lib/format";
import { cuentasPorCliente } from "@/store/selectors";
import { useAppStore } from "@/store/useAppStore";
import { TIPOS_CLIENTE } from "@/types";
import type { Cliente, TipoCliente } from "@/types";
import { ClienteFormModal } from "./ClienteFormModal";
import { ClientesTable } from "./ClientesTable";

export function ClientesScreen() {
  const clientes = useAppStore((state) => state.clientes);
  const tickets = useAppStore((state) => state.tickets);
  const notificar = useAppStore((state) => state.notificar);

  const [texto, setTexto] = useState("");
  const [tipo, setTipo] = useState<TipoCliente | "">("");
  const [soloActivos, setSoloActivos] = useState("");
  const [enEdicion, setEnEdicion] = useState<Cliente | undefined>();
  const [formAbierto, setFormAbierto] = useState(false);
  const [aEliminar, setAEliminar] = useState<Cliente | undefined>();

  const filtrados = useMemo(() => {
    const busqueda = texto.trim().toLowerCase();
    return clientes.filter((cliente) => {
      if (tipo && cliente.tipo !== tipo) return false;
      if (soloActivos === "activos" && !cliente.activo) return false;
      if (soloActivos === "inactivos" && cliente.activo) return false;
      if (!busqueda) return true;
      return [cliente.razonSocial, cliente.nombreFantasia, cliente.cuit, cliente.codigo]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(busqueda);
    });
  }, [clientes, texto, tipo, soloActivos]);

  const cuentas = useMemo(
    () => cuentasPorCliente(tickets, clientes),
    [tickets, clientes],
  );
  const saldoTotal = cuentas.reduce((total, c) => total + c.saldoCuentaCorriente, 0);
  const excedidos = cuentas.filter((c) => c.disponible < 0).length;

  const eliminar = async () => {
    if (!aEliminar) return;
    try {
      await clientesApi.eliminar(aEliminar.id);
      notificar("Cliente eliminado.", "info");
    } catch (problema) {
      notificar(
        problema instanceof ApiError ? problema.message : "No se pudo eliminar.",
        "error",
      );
    } finally {
      setAEliminar(undefined);
    }
  };

  return (
    <>
      <PageHeader
        titulo="Clientes"
        descripcion="Cuentas, condiciones comerciales y saldo en cuenta corriente."
        acciones={
          <Button
            icono={<Icon nombre="mas" />}
            tamano="sm"
            onClick={() => {
              setEnEdicion(undefined);
              setFormAbierto(true);
            }}
          >
            Nuevo cliente
          </Button>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <StatCard
          etiqueta="Clientes activos"
          valor={String(clientes.filter((c) => c.activo).length)}
          detalle={`${clientes.length} en total`}
          acento="marca"
          icono={<Icon nombre="clientes" />}
        />
        <StatCard
          etiqueta="Saldo en cuenta corriente"
          valor={formatMoneda(saldoTotal)}
          detalle="Envíos facturados a cuenta"
          acento="azul"
          icono={<Icon nombre="dinero" />}
        />
        <StatCard
          etiqueta="Límite excedido"
          valor={String(excedidos)}
          detalle={excedidos ? "Revisar antes de tomar más envíos" : "Todo en orden"}
          acento={excedidos ? "rojo" : "verde"}
          icono={<Icon nombre="alerta" />}
        />
      </div>

      <Card className="mb-4">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <SearchInput
            valor={texto}
            onCambio={setTexto}
            placeholder="Razón social, CUIT o código…"
            className="lg:col-span-2"
          />
          <Select
            opciones={TIPOS_CLIENTE}
            placeholder="Todos los tipos"
            value={tipo}
            onChange={(e) => setTipo(e.target.value as TipoCliente | "")}
          />
          <Select
            opciones={[
              { value: "activos", label: "Solo activos" },
              { value: "inactivos", label: "Solo inactivos" },
            ]}
            placeholder="Todos los estados"
            value={soloActivos}
            onChange={(e) => setSoloActivos(e.target.value)}
          />
        </div>
      </Card>

      <Card sinPadding>
        <ClientesTable
          clientes={filtrados}
          onEditar={(cliente) => {
            setEnEdicion(cliente);
            setFormAbierto(true);
          }}
          onEliminar={setAEliminar}
        />
      </Card>

      {formAbierto && (
        <ClienteFormModal
          key={enEdicion?.id ?? "nuevo"}
          cliente={enEdicion}
          onCerrar={() => setFormAbierto(false)}
        />
      )}

      {aEliminar && (
        <ConfirmDialog
          titulo="Eliminar cliente"
          mensaje={`Se va a eliminar a ${aEliminar.razonSocial}. Esta acción no se puede deshacer.`}
          onConfirmar={eliminar}
          onCancelar={() => setAEliminar(undefined)}
        />
      )}
    </>
  );
}
