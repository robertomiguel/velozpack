/**
 * La firma de la página: el envío contado como lo que es, una hoja de ruta.
 * Cada parada es un estado real del ticket, así que la numeración no decora —
 * es el orden en el que el envío cambia de mano.
 */
const PARADAS = [
  {
    estado: "Pendiente",
    titulo: "Cargás el pedido",
    detalle:
      "Origen, destino, qué mandás y cuándo. Marcás los dos puntos en el mapa y el precio sale en pantalla, con la tarifa de esa zona y tu descuento ya aplicados.",
  },
  {
    estado: "Asignado",
    titulo: "Entra en un recorrido",
    detalle:
      "Un operador confirma la zona y el envío se suma a la hoja de ruta del cadete que mejor lo toma, según prioridad, horario y capacidad del vehículo.",
  },
  {
    estado: "Retirado",
    titulo: "El cadete pasa a buscarlo",
    detalle:
      "Confirma el retiro con el paquete en la mano. Desde ese momento el envío tiene responsable y hora, no una promesa.",
  },
  {
    estado: "En tránsito",
    titulo: "El recorrido se recalcula",
    detalle:
      "Después de cada parada, lo que queda por hacer se reordena por el camino más corto. Nadie vuelve sobre sus pasos.",
  },
  {
    estado: "Entregado",
    titulo: "Firma en destino",
    detalle:
      "Queda quién recibió, a qué hora y con qué observación. El código de seguimiento sigue sirviendo para consultarlo después.",
  },
];

export function RutaDelEnvio() {
  return (
    <section id="ruta" className="scroll-mt-16 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <p className="tipo-volanta text-marca-600">Hoja de ruta</p>
        <h2 className="tipo-titulo mt-4 max-w-2xl text-4xl leading-[0.98] font-extrabold text-slate-900 sm:text-5xl">
          Cinco paradas entre el mostrador y la puerta
        </h2>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
          Un envío no es una caja que desaparece. Es una secuencia de manos y
          horarios, y cada tramo queda anotado: el mismo estado que ve el
          operador es el que ves vos.
        </p>

        <ol className="relative mt-14 grid gap-0 lg:grid-cols-5 lg:gap-6">
          <span
            aria-hidden
            className="ruta-linea absolute top-[1.375rem] right-0 left-0 hidden h-px origin-left bg-gradient-to-r from-marca-500 via-marca-400 to-marca-200 lg:block"
          />

          {PARADAS.map((parada, indice) => (
            <li
              key={parada.estado}
              className="relative flex gap-5 lg:block lg:gap-0"
            >
              <div className="flex flex-col items-center lg:block">
                <span
                  className={`relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full font-mono text-sm font-semibold ${
                    indice === PARADAS.length - 1
                      ? "bg-marca-600 text-white"
                      : "bg-white text-marca-700 ring-1 ring-marca-200"
                  }`}
                >
                  {indice + 1}
                </span>
                {indice < PARADAS.length - 1 && (
                  <span
                    aria-hidden
                    className="my-2 w-px flex-1 bg-marca-200 lg:hidden"
                  />
                )}
              </div>

              <div className="pb-10 lg:mt-7 lg:pb-0 lg:pr-4">
                <p className="tipo-volanta text-slate-400">{parada.estado}</p>
                <h3 className="tipo-titulo mt-2 text-xl font-bold text-slate-900">
                  {parada.titulo}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {parada.detalle}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
