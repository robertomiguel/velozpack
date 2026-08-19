"use client";

import { useState } from "react";
import { SelectorUbicacionModal } from "@/components/mapa/SelectorUbicacionModal";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { formatCoordenada, tieneCoordenadas } from "@/lib/geo";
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
  const [ubicando, setUbicando] = useState(false);
  const set = <K extends keyof Ubicacion>(campo: K, dato: Ubicacion[K]) =>
    onCambio({ ...valor, [campo]: dato });

  return (
    <fieldset className="rounded-lg border border-slate-200 p-4">
      <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {titulo}
      </legend>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        {tieneCoordenadas(valor) ? (
          <p className="flex items-center gap-1.5 text-xs text-emerald-700">
            <Icon nombre="check" className="size-3.5" />
            Ubicado en el mapa
            <span className="tabular-nums text-slate-400">
              {formatCoordenada(valor)}
            </span>
          </p>
        ) : (
          <p className="text-xs text-slate-400">
            Sin ubicar: no se puede calcular la distancia real ni armar la hoja de ruta.
          </p>
        )}
        <Button
          type="button"
          variante="secundario"
          tamano="sm"
          icono={<Icon nombre="mapa" className="size-3.5" />}
          onClick={() => setUbicando(true)}
        >
          {tieneCoordenadas(valor) ? "Ajustar en el mapa" : "Buscar en el mapa"}
        </Button>
      </div>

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

      {ubicando && (
        <SelectorUbicacionModal
          titulo={`Ubicar ${titulo.toLowerCase()}`}
          valor={valor}
          onAceptar={(ubicacion) => {
            onCambio(ubicacion);
            setUbicando(false);
          }}
          onCerrar={() => setUbicando(false)}
        />
      )}
    </fieldset>
  );
}
