"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { SearchInput } from "@/components/ui/SearchInput";
import { CENTRO_DEFECTO, coordenadaDe, formatCoordenada, textoDireccion } from "@/lib/geo";
import { aplicarDireccion, direccionDeCoordenada } from "@/lib/geocoding";
import type { DireccionGeocodificada, SugerenciaDireccion } from "@/lib/geocoding";
import type { Marcador } from "@/lib/maplibre";
import type { Coordenada, Ubicacion } from "@/types";
import { useBuscadorDirecciones } from "./useBuscadorDirecciones";
import { useMapa } from "./useMapa";

interface Props {
  titulo: string;
  valor: Ubicacion;
  onAceptar: (ubicacion: Ubicacion) => void;
  onCerrar: () => void;
}

const sinPais = (ubicacion: Ubicacion) =>
  textoDireccion(ubicacion).replace(", Argentina", "");

/**
 * Busca la dirección por texto y deja ajustar el punto exacto sobre el mapa.
 * Devuelve la ubicación con `lat`/`lng`, que es lo que después permite calcular
 * distancias reales y armar la hoja de ruta.
 */
export function SelectorUbicacionModal({ titulo, valor, onAceptar, onCerrar }: Props) {
  const [inicial] = useState(() => coordenadaDe(valor) ?? CENTRO_DEFECTO);

  const [texto, setTexto] = useState(() => (valor.calle ? sinPais(valor) : ""));
  const [listaAbierta, setListaAbierta] = useState(false);

  const [coordenada, setCoordenada] = useState<Coordenada>(inicial);
  const [direccion, setDireccion] = useState<DireccionGeocodificada | null>(null);
  const [aResolver, setAResolver] = useState<Coordenada | null>(null);
  /** Lo que falló al resolver el punto del mapa; el buscador avisa por su cuenta. */
  const [avisoPunto, setAvisoPunto] = useState<string | null>(null);

  const { buscando, sugerencias, aviso: avisoBusqueda } = useBuscadorDirecciones(texto, {
    cerca: inicial,
    activo: listaAbierta,
  });

  const { contenedor, mapa, gl, listo, error } = useMapa({
    centro: inicial,
    zoom: coordenadaDe(valor) ? 16 : 12,
  });
  const marcador = useRef<Marcador | null>(null);

  /** Punto elegido sobre el mapa: se mueve el pin y se resuelve la calle. */
  const marcarEnElMapa = useCallback((punto: Coordenada) => {
    setCoordenada(punto);
    setAResolver(punto);
  }, []);

  // Dirección del punto marcado sobre el mapa.
  useEffect(() => {
    if (!aResolver) return;
    const control = new AbortController();

    direccionDeCoordenada(aResolver, control.signal)
      .then((encontrada) => {
        if (control.signal.aborted) return;
        setDireccion(encontrada ?? null);
        setAvisoPunto(encontrada ? null : "No se pudo resolver la calle de ese punto.");
      })
      .catch(() => {
        if (!control.signal.aborted) {
          setAvisoPunto("No se pudo resolver la calle de ese punto.");
        }
      });

    return () => control.abort();
  }, [aResolver]);

  // Pin arrastrable + clic sobre el mapa. Como el marcador es un nodo del DOM,
  // no hace falta esperar al estilo: se ve aunque los tiles vayan lentos.
  useEffect(() => {
    if (!mapa || !gl) return;

    const pin = new gl.Marker({ draggable: true, color: "#ea3f06" })
      .setLngLat([inicial.lng, inicial.lat])
      .addTo(mapa);

    pin.on("dragend", () => {
      const { lat, lng } = pin.getLngLat();
      marcarEnElMapa({ lat, lng });
    });
    mapa.on("click", (evento) =>
      marcarEnElMapa({ lat: evento.lngLat.lat, lng: evento.lngLat.lng }),
    );

    marcador.current = pin;
    return () => {
      pin.remove();
      marcador.current = null;
    };
  }, [mapa, gl, inicial, marcarEnElMapa]);

  // El pin sigue al punto elegido, venga del mapa o del buscador.
  useEffect(() => {
    marcador.current?.setLngLat([coordenada.lng, coordenada.lat]);
    mapa?.easeTo({ center: [coordenada.lng, coordenada.lat], zoom: 16, duration: 400 });
  }, [coordenada, mapa]);

  const escribir = (nuevo: string) => {
    setTexto(nuevo);
    setListaAbierta(true);
  };

  const elegirSugerencia = (sugerencia: SugerenciaDireccion) => {
    setDireccion(sugerencia);
    setCoordenada(sugerencia.coordenada);
    setListaAbierta(false);
    setAvisoPunto(null);
  };

  const confirmar = () => {
    const elegida: DireccionGeocodificada = direccion
      ? { ...direccion, coordenada }
      : {
          etiqueta: sinPais(valor),
          detalle: "",
          calle: valor.calle,
          numero: valor.numero,
          localidad: valor.localidad,
          provincia: valor.provincia,
          codigoPostal: valor.codigoPostal ?? "",
          coordenada,
        };
    onAceptar(aplicarDireccion(valor, elegida));
  };

  return (
    <Modal
      titulo={titulo}
      descripcion="Buscá la dirección y ajustá el punto exacto tocando el mapa o arrastrando el pin."
      ancho="lg"
      onCerrar={onCerrar}
      pie={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={confirmar}>Usar esta ubicación</Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative">
          <SearchInput
            valor={texto}
            onCambio={escribir}
            placeholder="Av. Corrientes 1234, CABA"
          />
          {(buscando || sugerencias.length > 0) && (
            <ul className="absolute inset-x-0 top-full z-10 mt-1 max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
              {buscando && (
                <li className="px-3 py-2 text-sm text-slate-400">Buscando…</li>
              )}
              {sugerencias.map((sugerencia) => (
                <li key={sugerencia.id}>
                  <button
                    type="button"
                    onClick={() => elegirSugerencia(sugerencia)}
                    className="block w-full px-3 py-2 text-left hover:bg-slate-50"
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

        <div className="relative overflow-hidden rounded-xl bg-slate-200">
          <div ref={contenedor} className="h-80 w-full" />
          {(error || !listo) && (
            <p className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full bg-white/90 px-3 py-1 text-xs text-slate-600 shadow">
              {error ?? "Cargando mapa…"}
            </p>
          )}
        </div>

        <div className="rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-inset ring-slate-200">
          <p className="text-sm font-medium text-slate-800">
            {direccion?.etiqueta ?? sinPais(valor)}
          </p>
          <p className="text-xs text-slate-500">
            {direccion?.detalle || "Ajustá el punto en el mapa"} ·{" "}
            <span className="tabular-nums">{formatCoordenada(coordenada)}</span>
          </p>
        </div>

        {(avisoPunto ?? avisoBusqueda) && (
          <p className="text-xs text-amber-700">{avisoPunto ?? avisoBusqueda}</p>
        )}
      </div>
    </Modal>
  );
}
