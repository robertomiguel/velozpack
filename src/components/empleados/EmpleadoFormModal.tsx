"use client";

import { useState } from "react";
import { ApiError, empleadosApi } from "@/api";
import { UbicacionFieldset } from "@/components/tickets/UbicacionFieldset";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { toInputDate } from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";
import {
  ESTADOS_EMPLEADO,
  ROLES_EMPLEADO,
  UBICACION_VACIA,
} from "@/types";
import type { Empleado, EmpleadoInput } from "@/types";

interface Props {
  empleado?: Empleado;
  onCerrar: () => void;
}

function inicial(empleado?: Empleado): EmpleadoInput {
  if (empleado) {
    const { id, ...resto } = empleado;
    void id;
    return resto;
  }
  return {
    legajo: "",
    nombre: "",
    apellido: "",
    dni: "",
    cuil: "",
    fechaNacimiento: "",
    telefono: "",
    email: "",
    direccion: { ...UBICACION_VACIA },
    contactoEmergencia: "",
    telefonoEmergencia: "",
    rol: "cadete",
    estado: "activo",
    fechaIngreso: new Date().toISOString().slice(0, 10),
    comisionPorcentaje: 30,
    tipoVehiculoId: "",
    patente: "",
    licenciaNumero: "",
    licenciaVencimiento: "",
    seguroVencimiento: "",
    observaciones: "",
  };
}

export function EmpleadoFormModal({ empleado, onCerrar }: Props) {
  const tiposVehiculo = useAppStore((state) => state.tiposVehiculo);
  const notificar = useAppStore((state) => state.notificar);

  const [datos, setDatos] = useState<EmpleadoInput>(() => inicial(empleado));
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);


  const set = <K extends keyof EmpleadoInput>(campo: K, valor: EmpleadoInput[K]) =>
    setDatos((actual) => ({ ...actual, [campo]: valor }));

  const esCadete = datos.rol === "cadete";
  const vehiculo = tiposVehiculo.find((v) => v.id === datos.tipoVehiculoId);

  const guardar = async () => {
    setGuardando(true);
    setError(null);
    try {
      if (!datos.nombre.trim() || !datos.apellido.trim() || !datos.dni.trim()) {
        throw new ApiError("Nombre, apellido y DNI son obligatorios.");
      }
      if (empleado) {
        await empleadosApi.actualizar(empleado.id, datos);
        notificar("Empleado actualizado.");
      } else {
        await empleadosApi.crear(datos);
        notificar("Empleado dado de alta.");
      }
      onCerrar();
    } catch (problema) {
      setError(
        problema instanceof ApiError
          ? problema.message
          : "No se pudo guardar el empleado.",
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      titulo={empleado ? "Editar empleado" : "Nuevo empleado"}
      descripcion="Datos personales, situación laboral y vehículo asignado."
      ancho="lg"
      onCerrar={onCerrar}
      pie={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={guardar} cargando={guardando}>
            {empleado ? "Guardar cambios" : "Dar de alta"}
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
            Datos personales
          </legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Apellido" requerido>
              <Input
                value={datos.apellido}
                onChange={(e) => set("apellido", e.target.value)}
              />
            </Field>
            <Field label="Nombre" requerido>
              <Input
                value={datos.nombre}
                onChange={(e) => set("nombre", e.target.value)}
              />
            </Field>
            <Field label="DNI" requerido>
              <Input value={datos.dni} onChange={(e) => set("dni", e.target.value)} />
            </Field>
            <Field label="CUIL">
              <Input
                value={datos.cuil}
                onChange={(e) => set("cuil", e.target.value)}
                placeholder="20-12345678-9"
              />
            </Field>
            <Field label="Fecha de nacimiento">
              <Input
                type="date"
                value={toInputDate(datos.fechaNacimiento)}
                onChange={(e) => set("fechaNacimiento", e.target.value)}
              />
            </Field>
            <Field label="Teléfono">
              <Input
                value={datos.telefono}
                onChange={(e) => set("telefono", e.target.value)}
              />
            </Field>
            <Field label="Email" className="col-span-2">
              <Input
                type="email"
                value={datos.email}
                onChange={(e) => set("email", e.target.value)}
              />
            </Field>
            <Field label="Contacto de emergencia" className="col-span-2">
              <Input
                value={datos.contactoEmergencia}
                onChange={(e) => set("contactoEmergencia", e.target.value)}
              />
            </Field>
            <Field label="Teléfono de emergencia" className="col-span-2">
              <Input
                value={datos.telefonoEmergencia}
                onChange={(e) => set("telefonoEmergencia", e.target.value)}
              />
            </Field>
          </div>
        </fieldset>

        <UbicacionFieldset
          titulo="Domicilio"
          valor={datos.direccion}
          onCambio={(direccion) => set("direccion", direccion)}
          conContacto={false}
        />

        <fieldset className="rounded-lg border border-slate-200 p-4">
          <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Situación laboral
          </legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Legajo" requerido>
              <Input
                value={datos.legajo}
                onChange={(e) => set("legajo", e.target.value)}
                placeholder="C-005"
              />
            </Field>
            <Field label="Rol">
              <Select
                opciones={ROLES_EMPLEADO}
                value={datos.rol}
                onChange={(e) => set("rol", e.target.value as EmpleadoInput["rol"])}
              />
            </Field>
            <Field label="Estado">
              <Select
                opciones={ESTADOS_EMPLEADO}
                value={datos.estado}
                onChange={(e) =>
                  set("estado", e.target.value as EmpleadoInput["estado"])
                }
              />
            </Field>
            <Field label="Fecha de ingreso">
              <Input
                type="date"
                value={toInputDate(datos.fechaIngreso)}
                onChange={(e) => set("fechaIngreso", e.target.value)}
              />
            </Field>
            <Field
              label="Comisión (%)"
              ayuda="Se aplica sobre el neto de cada envío."
              className="col-span-2"
            >
              <Input
                type="number"
                min={0}
                max={100}
                value={datos.comisionPorcentaje}
                onChange={(e) => set("comisionPorcentaje", Number(e.target.value))}
              />
            </Field>
          </div>
        </fieldset>

        {esCadete && (
          <fieldset className="rounded-lg border border-slate-200 p-4">
            <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Vehículo
            </legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Field label="Tipo de vehículo" requerido className="col-span-2">
                <Select
                  opciones={tiposVehiculo
                    .filter((v) => v.activo)
                    .map((v) => ({
                      value: v.id,
                      label: `${v.nombre} · ${v.capacidadKg} kg`,
                    }))}
                  placeholder="Seleccioná un vehículo"
                  value={datos.tipoVehiculoId ?? ""}
                  onChange={(e) => set("tipoVehiculoId", e.target.value)}
                />
              </Field>
              <Field label="Patente" className="col-span-2">
                <Input
                  value={datos.patente ?? ""}
                  onChange={(e) => set("patente", e.target.value.toUpperCase())}
                  disabled={!vehiculo?.requierePatente}
                  placeholder={
                    vehiculo?.requierePatente ? "AB123CD" : "No aplica"
                  }
                />
              </Field>
              <Field label="N° de licencia" className="col-span-2">
                <Input
                  value={datos.licenciaNumero ?? ""}
                  onChange={(e) => set("licenciaNumero", e.target.value)}
                  disabled={!vehiculo?.requiereLicencia}
                />
              </Field>
              <Field label="Vencimiento licencia">
                <Input
                  type="date"
                  value={toInputDate(datos.licenciaVencimiento)}
                  onChange={(e) => set("licenciaVencimiento", e.target.value)}
                  disabled={!vehiculo?.requiereLicencia}
                />
              </Field>
              <Field label="Vencimiento seguro">
                <Input
                  type="date"
                  value={toInputDate(datos.seguroVencimiento)}
                  onChange={(e) => set("seguroVencimiento", e.target.value)}
                />
              </Field>
            </div>
          </fieldset>
        )}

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
