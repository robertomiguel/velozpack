import type { Metadata } from "next";
import { HomeScreen } from "@/components/home/HomeScreen";

export const metadata: Metadata = {
  title: "VelozPack · Cadetería y encomiendas en CABA y GBA",
  description:
    "Mensajería para empresas en CABA y Gran Buenos Aires: retiro en el día, recorridos optimizados y seguimiento de cada envío hasta la firma en destino.",
};

export default function HomePage() {
  return <HomeScreen />;
}
