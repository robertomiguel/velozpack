import Image from "next/image";
import { FOTOS } from "./fotos";

/** Los cuatro tipos de servicio del tarifario, contados desde el lado del cliente. */
const SERVICIOS = [
  {
    nombre: "Express",
    ventana: "2 horas",
    detalle:
      "Sale apenas lo confirmás y va derecho a destino, sin compartir recorrido con otras paradas.",
  },
  {
    nombre: "Normal",
    ventana: "Mismo día",
    detalle:
      "Retiro y entrega dentro de la jornada, ordenado junto al resto del recorrido del cadete.",
  },
  {
    nombre: "Programado",
    ventana: "Día y franja",
    detalle:
      "Elegís cuándo. El turno queda reservado en la hoja de ruta antes de que arranque el día.",
  },
  {
    nombre: "Encomienda",
    ventana: "Bultos",
    detalle:
      "Peso y volumen mayores, con vehículo acorde y seguro sobre el valor declarado.",
  },
];

export function Servicios() {
  return (
    <section id="servicios" className="scroll-mt-16 bg-slate-100 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="tipo-volanta text-marca-600">Servicios</p>
            <h2 className="tipo-titulo mt-4 max-w-lg text-4xl leading-[0.98] font-extrabold text-slate-900 sm:text-5xl">
              Elegís el apuro, no el precio de lista
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-slate-600">
            La tarifa se arma por servicio y zona, con adicional por distancia
            real y por peso. Si el envío vuelve con documentación firmada, el
            retorno va en el mismo comprobante.
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          <div className="relative min-h-64 overflow-hidden rounded-2xl bg-slate-900 lg:row-span-2 lg:min-h-full">
            <Image
              src={FOTOS.moto.src}
              alt={FOTOS.moto.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <p className="tipo-volanta text-marca-400">Flota propia</p>
              <p className="tipo-titulo mt-2 text-2xl leading-tight font-bold text-white">
                Moto, bici, auto o utilitario según lo que haya que mover
              </p>
            </div>
          </div>

          {SERVICIOS.map((servicio) => (
            <article
              key={servicio.nombre}
              className="rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-marca-300"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="tipo-titulo text-2xl font-bold text-slate-900">
                  {servicio.nombre}
                </h3>
                <span className="rounded-full bg-marca-50 px-3 py-1 font-mono text-xs font-medium text-marca-700">
                  {servicio.ventana}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {servicio.detalle}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
