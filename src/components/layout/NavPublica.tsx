import Link from "next/link";

/**
 * Barra de las pantallas públicas: la marca, las secciones de la home y las dos
 * puertas de entrada. Los enlaces de sección apuntan a `/` con ancla para que
 * funcionen también fuera de la home.
 */
const SECCIONES = [
  { href: "/#ruta", label: "Cómo funciona" },
  { href: "/#servicios", label: "Servicios" },
  { href: "/#cobertura", label: "Cobertura" },
  { href: "/#empresas", label: "Empresas" },
];

const DESTACADO =
  "rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition-colors hover:bg-marca-100";
const SECUNDARIO =
  "hidden rounded-full px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white sm:block";

interface Props {
  /** Pantalla pública en la que estamos: su propio acceso no se repite. */
  actual?: "ingresar" | "seguimiento";
}

export function NavPublica({ actual }: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/85 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 sm:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-marca-500 text-sm font-bold text-white">
            VP
          </span>
          <span className="tipo-titulo text-lg font-bold text-white">
            VelozPack
          </span>
        </Link>

        <div className="ml-auto hidden items-center gap-7 md:flex">
          {SECCIONES.map((seccion) => (
            <Link
              key={seccion.href}
              href={seccion.href}
              className="text-sm text-slate-300 transition-colors hover:text-white"
            >
              {seccion.label}
            </Link>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {actual !== "seguimiento" && (
            <Link
              href="/seguimiento"
              className={actual === "ingresar" ? DESTACADO : SECUNDARIO}
            >
              Seguir un envío
            </Link>
          )}
          {actual !== "ingresar" && (
            <Link href="/ingresar" className={DESTACADO}>
              Ingresar
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
