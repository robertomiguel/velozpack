import { Icon } from "@/components/ui/Icon";
import { formatFechaHora, formatUbicacion } from "@/lib/format";
import type { Ubicacion } from "@/types";

interface Props {
  titulo: string;
  ubicacion: Ubicacion;
  fecha?: string;
}

/** Vista de lectura de un punto del recorrido (retiro o entrega). */
export function UbicacionResumen({ titulo, ubicacion, fecha }: Props) {
  return (
    <div>
      <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <Icon nombre="mapa" className="size-3.5" />
        {titulo}
      </p>
      <p className="text-sm font-medium text-slate-800">
        {formatUbicacion(ubicacion)}
      </p>
      <p className="text-xs text-slate-500">
        {[ubicacion.localidad, ubicacion.provincia, ubicacion.codigoPostal]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {(ubicacion.contacto || ubicacion.telefono) && (
        <p className="mt-1 text-xs text-slate-600">
          {[ubicacion.contacto, ubicacion.telefono].filter(Boolean).join(" · ")}
        </p>
      )}
      {ubicacion.referencia && (
        <p className="mt-1 text-xs italic text-slate-500">{ubicacion.referencia}</p>
      )}
      {fecha && (
        <p className="mt-1.5 text-xs text-slate-500">
          <Icon nombre="reloj" className="mr-1 inline size-3" />
          {formatFechaHora(fecha)}
        </p>
      )}
    </div>
  );
}
