import Image from "next/image";
import Link from "next/link";
import { FOTOS } from "./fotos";

/** Lo que cambia cuando la empresa abre cuenta, no cuando manda un envío suelto. */
const BENEFICIOS = [
  {
    titulo: "Cuenta corriente",
    detalle:
      "Límite acordado, saldo a la vista y resumen mensual. Se paga una vez, no envío por envío.",
  },
  {
    titulo: "Tarifa propia",
    detalle:
      "Precio por servicio y zona con tu descuento comercial ya cargado. Sin cotizar cada pedido.",
  },
  {
    titulo: "Portal para tu equipo",
    detalle:
      "Cualquiera de tu oficina carga el envío, sigue el estado y descarga el comprobante.",
  },
  {
    titulo: "Comprobante por envío",
    detalle:
      "Quién recibió, a qué hora y con qué observación. Queda registrado y se consulta después.",
  },
];

export function ParaEmpresas() {
  return (
    <section id="empresas" className="scroll-mt-16 bg-white py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center lg:gap-16">
        <div className="relative aspect-3/2 overflow-hidden rounded-2xl lg:aspect-4/5">
          <Image
            src={FOTOS.camioneta.src}
            alt={FOTOS.camioneta.alt}
            fill
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-cover object-center"
          />
        </div>

        <div>
          <p className="tipo-volanta text-marca-600">Para empresas</p>
          <h2 className="tipo-titulo mt-4 text-4xl leading-[0.98] font-extrabold text-slate-900 sm:text-5xl">
            Si mandás todos los días, no deberías cotizar todos los días
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-600">
            Estudios, farmacias, distribuidoras y tiendas online trabajan con
            cuenta abierta: tarifa acordada, envíos cargados por su propio equipo
            y un resumen al cierre del mes.
          </p>

          <dl className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {BENEFICIOS.map((beneficio) => (
              <div key={beneficio.titulo} className="border-t border-slate-200 pt-4">
                <dt className="tipo-titulo text-lg font-bold text-slate-900">
                  {beneficio.titulo}
                </dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {beneficio.detalle}
                </dd>
              </div>
            ))}
          </dl>

          <Link
            href="/ingresar"
            className="mt-10 inline-flex h-12 items-center justify-center rounded-full bg-slate-900 px-7 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            Abrir cuenta
          </Link>
        </div>
      </div>
    </section>
  );
}
