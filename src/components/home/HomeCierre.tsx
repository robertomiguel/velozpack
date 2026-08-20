import Link from "next/link";

export function HomeCierre() {
  return (
    <footer className="bg-slate-950">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <p className="tipo-volanta text-marca-400">Empezar</p>
        <h2 className="tipo-titulo mt-4 max-w-2xl text-4xl leading-[0.98] font-extrabold text-white sm:text-5xl">
          Mandá el primero hoy y mirá cómo se arma el recorrido
        </h2>
        <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-400">
          Cargás origen y destino, ves el precio con tu tarifa y el envío entra
          en la próxima hoja de ruta. Si querés recorrer el sistema antes, entrá
          con los usuarios de demostración.
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            href="/portal/pedir"
            className="inline-flex h-12 items-center justify-center rounded-full bg-marca-500 px-7 text-sm font-semibold text-white transition-colors hover:bg-marca-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-400"
          >
            Pedir un envío
          </Link>
          <Link
            href="/ingresar"
            className="inline-flex h-12 items-center justify-center rounded-full px-7 text-sm font-semibold text-white ring-1 ring-inset ring-white/20 transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Ingresar al sistema
          </Link>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-marca-500 text-sm font-bold text-white">
              VP
            </span>
            <span className="tipo-titulo text-lg font-bold text-white">
              VelozPack
            </span>
          </div>

          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
            <a href="#ruta" className="transition-colors hover:text-white">
              Cómo funciona
            </a>
            <a href="#servicios" className="transition-colors hover:text-white">
              Servicios
            </a>
            <a href="#cobertura" className="transition-colors hover:text-white">
              Cobertura
            </a>
            <Link
              href="/seguimiento"
              className="transition-colors hover:text-white"
            >
              Seguir un envío
            </Link>
          </nav>
        </div>

        <p className="mt-6 text-xs text-slate-500">
          MVP de demostración: los datos viven en este navegador. Fotografías de{" "}
          <a
            href="https://unsplash.com"
            className="underline decoration-slate-700 underline-offset-2 transition-colors hover:text-slate-300"
          >
            Unsplash
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
