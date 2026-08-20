"use client";

import { useState } from "react";
import { ApiError, clientesApi } from "@/api";
import { ComboDireccion } from "@/components/mapa/ComboDireccion";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { toInputDate } from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";
import {
  CONDICIONES_IVA,
  CONDICIONES_PAGO,
  TIPOS_CLIENTE,
  UBICACION_VACIA,
} from "@/types";
import type { Cliente, ClienteInput } from "@/types";

interface Props {
  cliente?: Cliente;
  onCerrar: () => void;
}

function inicial(cliente: Cliente | undefined, siguienteCodigo: string): ClienteInput {
  if (cliente) {
    const { id, ...resto } = cliente;
    void id;
    return resto;
  }
  return {
    codigo: siguienteCodigo,
    razonSocial: "",
    nombreFantasia: "",
    tipo: "empresa",
    cuit: "",
    condicionIva: "responsable_inscripto",
    contacto: "",
    telefono: "",
    email: "",
    direccion: { ...UBICACION_VACIA },
    condicionPago: "cuenta_corriente",
    descuentoPorcentaje: 0,
    limiteCredito: 300000,
    activo: true,
    fechaAlta: new Date().toISOString().slice(0, 10),
    observaciones: "",
  };
}

export function ClienteFormModal({ cliente, onCerrar }: Props) {
  const clientes = useAppStore((state) => state.clientes);
  const notificar = useAppStore((state) => state.notificar);

  const siguienteCodigo = `CL-${String(clientes.length + 1).padStart(4, "0")}`;
  const [datos, setDatos] = useState<ClienteInput>(() =>
    inicial(cliente, siguienteCodigo),
  );
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);


  const set = <K extends keyof ClienteInput>(campo: K, valor: ClienteInput[K]) =>
    setDatos((actual) => ({ ...actual, [campo]: valor }));

  const guardar = async () => {
    setGuardando(true);
    setError(null);
    try {
      if (!datos.razonSocial.trim()) {
        throw new ApiError("La razón social es obligatoria.");
      }
      if (cliente) {
        await clientesApi.actualizar(cliente.id, datos);
        notificar("Cliente actualizado.");
      } else {
        await clientesApi.crear(datos);
        notificar("Cliente dado de alta.");
      }
      onCerrar();
    } catch (problema) {
      setError(
        problema instanceof ApiError
          ? problema.message
          : "No se pudo guardar el cliente.",
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      titulo={cliente ? "Editar cliente" : "Nuevo cliente"}
      descripcion="Datos fiscales, contacto y condiciones comerciales."
      ancho="lg"
      onCerrar={onCerrar}
      pie={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={guardar} cargando={guardando}>
            {cliente ? "Guardar cambios" : "Dar de alta"}
          </Button>
        </>
      }
    >
      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-inset ring-red-200">
          {error}
        </p>
      )}

      <div className="space-y-5">
        <fieldset className="rounded-lg border border-slate-200 p-4">
          <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Identificación
          </legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Código" requerido>
              <Input
                value={datos.codigo}
                onChange={(e) => set("codigo", e.target.value)}
              />
            </Field>
            <Field label="Tipo">
              <Select
                opciones={TIPOS_CLIENTE}
                value={datos.tipo}
                onChange={(e) => set("tipo", e.target.value as ClienteInput["tipo"])}
              />
            </Field>
            <Field label="Razón social" requerido className="col-span-2">
              <Input
                value={datos.razonSocial}
                onChange={(e) => set("razonSocial", e.target.value)}
              />
            </Field>
            <Field label="Nombre de fantasía" className="col-span-2">
              <Input
                value={datos.nombreFantasia ?? ""}
                onChange={(e) => set("nombreFantasia", e.target.value)}
              />
            </Field>
            <Field label="CUIT / CUIL" requerido>
              <Input
                value={datos.cuit}
                onChange={(e) => set("cuit", e.target.value)}
                placeholder="30-12345678-9"
              />
            </Field>
            <Field label="Condición IVA">
              <Select
                opciones={CONDICIONES_IVA}
                value={datos.condicionIva}
                onChange={(e) =>
                  set("condicionIva", e.target.value as ClienteInput["condicionIva"])
                }
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="rounded-lg border border-slate-200 p-4">
          <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Contacto
          </legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label="Persona de contacto">
              <Input
                value={datos.contacto}
                onChange={(e) => set("contacto", e.target.value)}
              />
            </Field>
            <Field label="Teléfono">
              <Input
                value={datos.telefono}
                onChange={(e) => set("telefono", e.target.value)}
              />
            </Field>
            <Field label="Email">
              <Input
                type="email"
                value={datos.email}
                onChange={(e) => set("email", e.target.value)}
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="rounded-lg border border-slate-200 p-4">
          <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Domicilio
          </legend>
          <p className="mb-3 text-xs text-slate-500">
            Es el origen por defecto de sus envíos. Elegilo del buscador para que
            quede con coordenadas: de ahí salen la distancia, la zona y el precio.
          </p>
          <ComboDireccion
            etiqueta="Dirección"
            valor={datos.direccion}
            onCambio={(direccion) => set("direccion", direccion)}
            tono="azul"
            placeholder="Av. Corrientes 1234, CABA"
            conMapa
            detalleSiempre
            conContacto={false}
          />
        </fieldset>

        <fieldset className="rounded-lg border border-slate-200 p-4">
          <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Condiciones comerciales
          </legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Condición de pago">
              <Select
                opciones={CONDICIONES_PAGO}
                value={datos.condicionPago}
                onChange={(e) =>
                  set("condicionPago", e.target.value as ClienteInput["condicionPago"])
                }
              />
            </Field>
            <Field label="Descuento (%)">
              <Input
                type="number"
                min={0}
                max={100}
                value={datos.descuentoPorcentaje}
                onChange={(e) => set("descuentoPorcentaje", Number(e.target.value))}
              />
            </Field>
            <Field label="Límite de crédito">
              <Input
                type="number"
                min={0}
                step="10000"
                value={datos.limiteCredito}
                onChange={(e) => set("limiteCredito", Number(e.target.value))}
              />
            </Field>
            <Field label="Fecha de alta">
              <Input
                type="date"
                value={toInputDate(datos.fechaAlta)}
                onChange={(e) => set("fechaAlta", e.target.value)}
              />
            </Field>
            <div className="col-span-2 sm:col-span-4">
              <Checkbox
                label="Cliente activo"
                descripcion="Los clientes inactivos no pueden generar envíos nuevos."
                checked={datos.activo}
                onChange={(e) => set("activo", e.target.checked)}
              />
            </div>
          </div>
        </fieldset>

        <Field label="Observaciones">
          <Textarea
            value={datos.observaciones ?? ""}
            onChange={(e) => set("observaciones", e.target.value)}
          />
        </Field>
      </div>
    </Modal>
  );
}
