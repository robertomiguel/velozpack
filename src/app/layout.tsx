import type { Metadata } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/Toaster";
import { MAPLIBRE_CSS_URL, MAPLIBRE_JS_URL } from "@/lib/maplibre";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Solo la titulación de la home pública. Se pide el eje de ancho para poder
// usarla semicondensada.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "VelozPack · Gestión de cadetería",
  description:
    "MVP de gestión para empresas de cadetería, mensajería y encomiendas.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover" as const,
};

/**
 * Layout raíz: solo lo común a la home pública y a las tres aplicaciones
 * (backoffice, cadete y portal del cliente). Cada una arma su propio marco en su
 * route group, y quien necesite el store se envuelve en `HydrationGate`.
 */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es-AR"
      className={`${geistSans.variable} ${geistMono.variable} ${archivo.variable}`}
    >
      <head>
        {/*
          El mapa se abre en casi todas las pantallas y su librería vive en un
          CDN. Sin esto la descarga arranca recién cuando monta el componente y
          el pin del origen tarda más de un segundo en aparecer; precargándola
          viaja en paralelo con el HTML.
        */}
        <link rel="preconnect" href="https://unpkg.com" crossOrigin="" />
        <link rel="preconnect" href="https://tiles.openfreemap.org" crossOrigin="" />
        <link rel="preconnect" href="https://photon.komoot.io" crossOrigin="" />
        <link rel="preload" as="script" href={MAPLIBRE_JS_URL} />
        <link rel="preload" as="style" href={MAPLIBRE_CSS_URL} />
      </head>
      <body className="font-sans antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
