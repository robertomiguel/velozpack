"use client";

import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import type { Ubicacion } from "@/types";

interface Props {
  titulo: string;
  valor: Ubicacion;
  onCambio: (ubicacion: Ubicacion) => void;
  /** Muestra contacto y teléfono del punto (retiro / entrega). */
  conContacto?: boolean;
}

export function UbicacionFieldset({
  titulo,
  valor,
  onCambio,
  conContacto = true,
}: Props) {
  const set = <K extends keyof Ubicacion>(campo: K, dato: Ubicacion[K]) =>
    onCambio({ ...valor, [campo]: dato });

  return (
    <fieldset className="rounded-lg border border-slate-200 p-4">
      <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {titulo}
      </legend>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
        <Field label="Calle" requerido className="col-span-2 sm:col-span-3">
          <Input
            value={valor.calle}
            onChange={(e) => set("calle", e.target.value)}
            placeholder="Av. Corrientes"
          />
        </Field>
        <Field label="Número" requerido className="sm:col-span-1">
          <Input
            value={valor.numero}
            onChange={(e) => set("numero", e.target.value)}
            placeholder="1234"
          />
        </Field>
        <Field label="Piso" className="sm:col-span-1">
          <Input value={valor.piso ?? ""} onChange={(e) => set("piso", e.target.value)} />
        </Field>
        <Field label="Depto" className="sm:col-span-1">
          <Input value={valor.depto ?? ""} onChange={(e) => set("depto", e.target.value)} />
        </Field>

        <Field label="Localidad" requerido className="col-span-2 sm:col-span-2">
          <Input
            value={valor.localidad}
            onChange={(e) => set("localidad", e.target.value)}
            placeholder="CABA"
          />
        </Field>
        <Field label="Provincia" className="col-span-2 sm:col-span-2">
          <Input
            value={valor.provincia}
            onChange={(e) => set("provincia", e.target.value)}
          />
        </Field>
        <Field label="CP" className="sm:col-span-2">
          <Input
            value={valor.codigoPostal ?? ""}
            onChange={(e) => set("codigoPostal", e.target.value)}
          />
        </Field>

        {conContacto && (
          <>
            <Field label="Contacto en el domicilio" className="col-span-2 sm:col-span-3">
              <Input
                value={valor.contacto ?? ""}
                onChange={(e) => set("contacto", e.target.value)}
                placeholder="Recepción / nombre"
              />
            </Field>
            <Field label="Teléfono" className="col-span-2 sm:col-span-3">
              <Input
                value={valor.telefono ?? ""}
                onChange={(e) => set("telefono", e.target.value)}
                placeholder="11 5555-5555"
              />
            </Field>
          </>
        )}

        <Field
          label="Referencia"
          className="col-span-2 sm:col-span-6"
          ayuda="Timbre, horario de atención, entre calles…"
        >
          <Input
            value={valor.referencia ?? ""}
            onChange={(e) => set("referencia", e.target.value)}
          />
        </Field>
      </div>
    </fieldset>
  );
}
