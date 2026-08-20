import { NavPublica } from "@/components/layout/NavPublica";
import { Cobertura } from "./Cobertura";
import { HomeCierre } from "./HomeCierre";
import { HomeHero } from "./HomeHero";
import { ParaEmpresas } from "./ParaEmpresas";
import { RutaDelEnvio } from "./RutaDelEnvio";
import { Servicios } from "./Servicios";

/**
 * Home pública: promociona el servicio de cadetería. No lee del store ni
 * necesita sesión — es la única pantalla estática del proyecto.
 */
export function HomeScreen() {
  return (
    <div className="bg-white">
      <NavPublica />
      <main>
        <HomeHero />
        <RutaDelEnvio />
        <Servicios />
        <Cobertura />
        <ParaEmpresas />
      </main>
      <HomeCierre />
    </div>
  );
}
