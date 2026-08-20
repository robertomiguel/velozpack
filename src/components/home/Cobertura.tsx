import Image from "next/image";
import { ZONAS } from "@/types";
import { FOTOS } from "./fotos";

/** Referencia de cada zona del tarifario, con las localidades que la definen. */
const LOCALIDADES: Record<string, string> = {
  caba: "Los 48 barrios, de Núñez a Mataderos.",
  gba_norte: "Vicente López, San Isidro, San Martín, Tigre, Pilar, Escobar.",
  gba_oeste: "Morón, Ramos Mejía, Ituzaingó, Merlo, Moreno, La Matanza.",
  gba_sur: "Avellaneda, Lanús, Lomas de Zamora, Quilmes, Berazategui, La Plata.",
  interior: "Resto del país, cotizado por distancia antes de salir.",
};

export function Cobertura() {
  return (
    <section id="cobertura" className="scroll-mt-16 bg-marca-50 py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="relative aspect-4/5 overflow-hidden rounded-2xl sm:aspect-3/2 lg:aspect-4/5">
          <Image
            src={FOTOS.bicicleta.src}
            alt={FOTOS.bicicleta.alt}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        <div>
          <p className="tipo-volanta text-marca-700">Cobertura</p>
          <h2 className="tipo-titulo mt-4 text-4xl leading-[0.98] font-extrabold text-slate-900 sm:text-5xl">
            De Retiro a La Plata, sin transbordos
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-slate-700">
            La zona sale de las dos direcciones y manda la más lejana: es la que
            fija la tarifa. Si el envío cruza al conurbano o al interior, lo
            sabés antes de confirmarlo, no en la factura.
          </p>

          <dl className="mt-9 divide-y divide-marca-200 border-y border-marca-200">
            {ZONAS.map((zona) => (
              <div
                key={zona.value}
                className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-6"
              >
                <dt className="tipo-titulo w-32 shrink-0 text-lg font-bold text-marca-800">
                  {zona.label}
                </dt>
                <dd className="text-sm leading-relaxed text-slate-600">
                  {LOCALIDADES[zona.value]}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
