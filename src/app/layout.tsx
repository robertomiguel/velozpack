import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { HydrationGate } from "@/components/layout/HydrationGate";
import { Toaster } from "@/components/ui/Toaster";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
 * Layout raíz: solo lo común a las tres aplicaciones (backoffice, cadete y
 * portal del cliente). Cada una arma su propio marco en su route group.
 */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="font-sans antialiased">
        <HydrationGate>{children}</HydrationGate>
        <Toaster />
      </body>
    </html>
  );
}
