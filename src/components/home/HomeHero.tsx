import Image from "next/image";
import Link from "next/link";
import { BuscarEnvio } from "./BuscarEnvio";
import { FOTOS } from "./fotos";

/** Cifras del servicio, no del marketing: son las que definen el producto. */
const DATOS = [
  { dato: "2 h", detalle: "ventana del envío express" },
  { dato: "5", detalle: "zonas: CABA, GBA y el interior" },
  { dato: "En vivo", detalle: "estado en cada parada" },
  { dato: "Mensual", detalle: "resumen de cuenta corriente" },
];

export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden bg-slate-950">
      <div className="relative z-10 mx-auto max-w-6xl px-5 pt-20 pb-12 sm:px-8 sm:pt-28 lg:pb-24">
        <div className="max-w-xl lg:max-w-[46%]">
          <p className="home-entra tipo-volanta text-marca-400">
            Cadetería en CABA y GBA
          </p>

          <h1
            className="home-entra tipo-titulo mt-5 text-5xl leading-[0.92] font-extrabold text-white sm:text-6xl lg:text-7xl"
            style={{ animationDelay: "80ms" }}
          >
            Sale ahora.
            <br />
            <span className="text-marca-500">Llega hoy.</span>
          </h1>

          <p
            className="home-entra mt-6 max-w-md text-base leading-relaxed text-slate-300 sm:text-lg"
            style={{ animationDelay: "160ms" }}
          >
            Mensajería y encomiendas para empresas. Retiramos en el día, armamos
            el recorrido más corto entre tus paradas y te mostramos dónde está
            cada envío hasta que alguien firma en destino.
          </p>

          <div
            className="home-entra mt-9 flex flex-col gap-4 sm:flex-row sm:items-center"
            style={{ animationDelay: "240ms" }}
          >
            <Link
              href="/portal/pedir"
              className="inline-flex h-12 items-center justify-center rounded-full bg-marca-500 px-7 text-sm font-semibold text-white transition-colors hover:bg-marca-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-400"
            >
              Pedir un envío
            </Link>
            <p className="text-sm text-slate-400">
              O consultá el estado con tu código:
            </p>
          </div>

          <div
            className="home-entra mt-4 max-w-sm"
            style={{ animationDelay: "320ms" }}
          >
            <BuscarEnvio />
          </div>
        </div>
      </div>

      {/* En el teléfono la foto es una banda bajo el texto; en escritorio ocupa
          la mitad derecha del hero. Va después en el DOM para que el orden de
          lectura en móvil sea copia → imagen. */}
      <div className="relative h-72 w-full sm:h-96 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[56%]">
        <Image
          src={FOTOS.cadete.src}
          alt={FOTOS.cadete.alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 56vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-950/25 to-transparent lg:bg-gradient-to-r lg:from-slate-950 lg:via-slate-950/45 lg:to-transparent"
        />
      </div>

      <div className="relative z-10 border-t border-white/10 bg-slate-950">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-white/10 sm:grid-cols-4">
          {DATOS.map((item) => (
            <div key={item.detalle} className="bg-slate-950 px-5 py-5 sm:px-8">
              <dt className="tipo-titulo text-2xl font-bold text-white">
                {item.dato}
              </dt>
              <dd className="mt-1 text-xs leading-snug text-slate-400">
                {item.detalle}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
