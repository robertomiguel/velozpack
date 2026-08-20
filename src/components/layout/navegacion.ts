import type { NombreIcono } from "@/components/ui/Icon";

export interface ItemNavegacion {
  href: string;
  label: string;
  icono: NombreIcono;
  grupo: "Operación" | "Maestros" | "Administración";
}

export const NAVEGACION: ItemNavegacion[] = [
  { href: "/panel", label: "Panel", icono: "dashboard", grupo: "Operación" },
  { href: "/tickets", label: "Envíos", icono: "envios", grupo: "Operación" },
  { href: "/recorridos", label: "Hojas de ruta", icono: "mapa", grupo: "Operación" },
  { href: "/clientes", label: "Clientes", icono: "clientes", grupo: "Maestros" },
  { href: "/empleados", label: "Empleados", icono: "empleados", grupo: "Maestros" },
  { href: "/vehiculos", label: "Vehículos", icono: "vehiculos", grupo: "Maestros" },
  { href: "/costos", label: "Tarifario", icono: "costos", grupo: "Administración" },
  {
    href: "/liquidaciones",
    label: "Liquidaciones",
    icono: "liquidaciones",
    grupo: "Administración",
  },
];

export const GRUPOS = ["Operación", "Maestros", "Administración"] as const;
