"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import type { NombreIcono } from "@/components/ui/Icon";
import { CLASES_CONTROL, Input } from "@/components/ui/Input";
import { textoDireccion, tieneCoordenadas } from "@/lib/geo";
import {
  aplicarDireccion,
  direccionDeCoordenada,
  geocodificarUbicacion,
} from "@/lib/geocoding";
import type { SugerenciaDireccion } from "@/lib/geocoding";
import { coordenadaActual, hayGeolocalizacion } from "@/lib/geolocalizacion";
import { UBICACION_VACIA } from "@/types";
import type { Ubicacion } from "@/types";
import { MapaRuta } from "./MapaRuta";
import type { PuntoMapa } from "./MapaRuta";
import { SelectorUbicacionModal } from "./SelectorUbicacionModal";
import { useBuscadorDirecciones } from "./useBuscadorDirecciones";

export type TonoDireccion = "marca" | "azul" | "violeta";

const PUNTOS: Record<TonoDireccion, string> = {
  marca: "bg-marca-600",
  azul: "bg-blue-600",
  violeta: "bg-violet-600",
};

export interface DireccionAtajo {
  label: string;
  ubicacion: Ubicacion;
}

interface Props {
  etiqueta: string;
  valor: Ubicacion;
  onCambio: (ubicacion: Ubicacion) => void;
  tono: TonoDireccion;
  placeholder?: string;
  /** Dirección guardada, para cargarla de un toque. */
  atajo?: DireccionAtajo;
  /** Ofrece tomar el punto del GPS del dispositivo. */
  conGps?: boolean;
  /** Muestra un mapa chico con el punto elegido. */
  conMapa?: boolean;
  /** Deja piso, depto y referencia siempre a la vista en vez de plegados. */
  detalleSiempre?: boolean;
  /** Incluye teléfono del domicilio entre los datos de detalle. */
  conContacto?: boolean;
  autoFocus?: boolean;
}

const sinPais = (ubicacion: Ubicacion) =>
  textoDireccion(ubicacion).replace(", Argentina", "");

/** Pastilla de acción rápida sobre el combo. */
function Atajo({
  icono,
  cargando = false,
  onClick,
  children,
}: {
  icono: NombreIcono;
  cargando?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={cargando}
      className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 active:bg-slate-300 disabled:opacity-60"
    >
      {cargando ? (
        <span className="size-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        <Icon nombre={icono} className="size-3.5" />
      )}
      {children}
    </button>
  );
}

/**
 * Combo de dirección con autocompletado: se escribe y se elige de la lista, y lo
 * que queda guardado siempre trae coordenadas. Es la única forma de cargar una
 * dirección en el sistema — sin lat/lng no hay distancia real, ni precio, ni
 * hoja de ruta.
 *
 * Mientras se escribe, el cuadro muestra el texto tipeado; si se sale sin elegir
 * nada, vuelve a mostrar la dirección ubicada. Así lo que se lee en el campo y
 * lo que está en el mapa nunca dicen cosas distintas.
 */
export function ComboDireccion({
  etiqueta,
  valor,
  onCambio,
  tono,
  placeholder = "Escribí calle y número",
  atajo,
  conGps = false,
  conMapa = false,
  detalleSiempre = false,
  conContacto = true,
  autoFocus = false,
}: Props) {
  const ubicado = tieneCoordenadas(valor) && !!valor.calle;
  const textoElegido = valor.calle ? sinPais(valor) : "";

  /** `null` = se muestra la dirección elegida. Un string = se está escribiendo. */
  const [consulta, setConsulta] = useState<string | null>(null);
  const [ajustando, setAjustando] = useState(false);
  const [conDetalle, setConDetalle] = useState(detalleSiempre);
  const [ubicandome, setUbicandome] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ubicando, setUbicando] = useState(false);
  const listaId = useId();
  /** Última dirección que ya se intentó geocodificar sola, para no repetirla. */
  const intentada = useRef<string | null>(null);
  /** El valor vigente, para no aplicar sobre él un resultado que quedó viejo. */
  const ultima = useRef(valor);
  useEffect(() => {
    ultima.current = valor;
  });

  const escribiendo = consulta !== null;
  const { buscando, sugerencias, aviso } = useBuscadorDirecciones(consulta ?? "", {
    activo: escribiendo,
  });

  const aceptar = (ubicacion: Ubicacion) => {
    onCambio(ubicacion);
    setConsulta(null);
    setError(null);
  };

  const elegir = (sugerencia: SugerenciaDireccion) =>
    aceptar(aplicarDireccion(valor, sugerencia));

  /**
   * Una dirección guardada sin coordenadas no se puede dibujar: el mapa queda
   * vacío aunque el campo muestre la calle. Pasa con todo lo que se cargó antes
   * de que el alta las exigiera. En vez de mostrar un mapa mudo, se resuelve
   * sola una vez contra el geocodificador.
   */
  useEffect(() => {
    if (ubicado || !valor.calle || !valor.localidad) return;
    // El ref alcanza para no consultar dos veces la misma dirección. No se
    // cancela al desmontar: en desarrollo React monta dos veces y cancelar la
    // primera dejaría la consulta hecha y el resultado tirado.
    if (intentada.current === textoElegido) return;
    intentada.current = textoElegido;
    const pedida = textoElegido;

    setUbicando(true);
    geocodificarUbicacion(valor)
      .then((coordenada) => {
        const ahora = ultima.current;
        // Se aplica solo si en el ínterin nadie cambió ni ubicó la dirección.
        if (!coordenada || tieneCoordenadas(ahora) || sinPais(ahora) !== pedida) return;
        onCambio({ ...ahora, ...coordenada });
      })
      .catch(() => undefined)
      .finally(() => setUbicando(false));
    // `textoElegido` resume la dirección: con eso alcanza para no repetir la consulta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textoElegido, ubicado]);

  const ubicarme = async () => {
    setUbicandome(true);
    setError(null);
    try {
      const coordenada = await coordenadaActual();
      const direccion = await direccionDeCoordenada(coordenada);
      if (direccion) {
        aceptar(aplicarDireccion(valor, direccion));
      } else {
        setError("Te ubicamos, pero no pudimos leer la calle. Ajustalo en el mapa.");
      }
    } catch (problema) {
      setError(problema instanceof Error ? problema.message : "No pudimos ubicarte.");
    } finally {
      setUbicandome(false);
    }
  };

  const detalle = <K extends keyof Ubicacion>(campo: K, dato: Ubicacion[K]) =>
    onCambio({ ...valor, [campo]: dato });

  const punto: PuntoMapa[] = ubicado
    ? [
        {
          id: "punto",
          coordenada: { lat: valor.lat!, lng: valor.lng! },
          // Un solo punto no necesita rótulo: alcanza con el globo del color del campo.
          etiqueta: "",
          titulo: etiqueta,
          tono,
        },
      ]
    : [];

  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <span className={`size-2.5 shrink-0 rounded-full ${PUNTOS[tono]}`} />
        {etiqueta}
      </label>

      <div className="relative">
        <input
          value={consulta ?? textoElegido}
          onChange={(evento) => setConsulta(evento.target.value)}
          onFocus={(evento) => evento.target.select()}
          // Sin elegir nada, el campo vuelve a mostrar la dirección ubicada: lo
          // que se lee acá siempre es lo que está marcado en el mapa.
          onBlur={() => setConsulta(null)}
          onKeyDown={(evento) => {
            if (evento.key === "Enter") {
              evento.preventDefault();
              if (sugerencias[0]) elegir(sugerencias[0]);
            }
            if (evento.key === "Escape") setConsulta(null);
          }}
          placeholder={placeholder}
          autoFocus={autoFocus}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-controls={listaId}
          aria-expanded={escribiendo && sugerencias.length > 0}
          className={`${CLASES_CONTROL} pr-9`}
        />

        {(consulta ?? textoElegido) && (
          <button
            type="button"
            onMouseDown={(evento) => evento.preventDefault()}
            onClick={() => {
              onCambio({ ...UBICACION_VACIA, provincia: valor.provincia });
              setConsulta("");
            }}
            aria-label={`Borrar ${etiqueta.toLowerCase()}`}
            className="absolute right-1.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ×
          </button>
        )}

        {escribiendo && (buscando || sugerencias.length > 0) && (
          <ul
            id={listaId}
            role="listbox"
            className="absolute inset-x-0 top-full z-30 mt-1 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
          >
            {buscando && <li className="px-3 py-2 text-sm text-slate-400">Buscando…</li>}
            {sugerencias.map((sugerencia) => (
              <li key={sugerencia.id}>
                <button
                  type="button"
                  // Evita el blur del campo: si no, el combo se cierra antes del clic.
                  onMouseDown={(evento) => evento.preventDefault()}
                  onClick={() => elegir(sugerencia)}
                  className="block w-full px-3 py-2.5 text-left hover:bg-slate-50 active:bg-slate-100"
                >
                  <span className="block text-sm text-slate-800">
                    {sugerencia.etiqueta}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {sugerencia.detalle}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {ubicado && (
          <span className="mr-1 inline-flex items-center gap-1 text-xs text-emerald-700">
            <Icon nombre="check" className="size-3.5" />
            Ubicado
          </span>
        )}
        {!ubicado && ubicando && (
          <span className="mr-1 inline-flex items-center gap-1 text-xs text-slate-500">
            <span className="size-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Ubicando…
          </span>
        )}
        {atajo && (
          <Atajo icono="clientes" onClick={() => aceptar({ ...atajo.ubicacion })}>
            {atajo.label}
          </Atajo>
        )}
        {conGps && hayGeolocalizacion() && (
          <Atajo icono="mapa" cargando={ubicandome} onClick={() => void ubicarme()}>
            {ubicandome ? "Ubicándote…" : "Mi ubicación"}
          </Atajo>
        )}
        <Atajo icono="mapa" onClick={() => setAjustando(true)}>
          En el mapa
        </Atajo>
      </div>

      {!ubicado && !ubicando && (consulta ?? "").trim().length > 0 && (
        <p className="text-xs text-amber-700">
          Elegí una dirección de la lista para ubicarla en el mapa.
        </p>
      )}

      {conMapa && (
        <MapaRuta puntos={punto} className="h-40" />
      )}

      {(ubicado || detalleSiempre) &&
        (conDetalle ? (
        <div className="grid grid-cols-4 gap-2">
          <Input
            value={valor.piso ?? ""}
            onChange={(e) => detalle("piso", e.target.value)}
            placeholder="Piso"
          />
          <Input
            value={valor.depto ?? ""}
            onChange={(e) => detalle("depto", e.target.value)}
            placeholder="Depto"
          />
          {conContacto ? (
            <Input
              value={valor.telefono ?? ""}
              onChange={(e) => detalle("telefono", e.target.value)}
              placeholder="Teléfono"
              inputMode="tel"
              className="col-span-2"
            />
          ) : (
            <Input
              value={valor.codigoPostal ?? ""}
              onChange={(e) => detalle("codigoPostal", e.target.value)}
              placeholder="Código postal"
              className="col-span-2"
            />
          )}
          <Input
            value={valor.referencia ?? ""}
            onChange={(e) => detalle("referencia", e.target.value)}
            placeholder="Timbre, horario, entre calles…"
            className="col-span-4"
          />
        </div>
        ) : (
          <button
            type="button"
            onClick={() => setConDetalle(true)}
            className="text-xs font-medium text-slate-500 hover:text-slate-700"
          >
            + Piso, depto, timbre o teléfono
          </button>
        ))}

      {(error || (escribiendo && aviso)) && (
        <p className="text-xs text-amber-700">{error ?? aviso}</p>
      )}

      {ajustando && (
        <SelectorUbicacionModal
          titulo={`Ubicar ${etiqueta.toLowerCase()}`}
          valor={valor}
          onAceptar={(ubicacion) => {
            aceptar(ubicacion);
            setAjustando(false);
          }}
          onCerrar={() => setAjustando(false)}
        />
      )}
    </div>
  );
}
