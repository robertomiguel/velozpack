import { USUARIOS_SEED } from "@/lib/seed";
import type { ID, Sesion, Usuario } from "@/types";
import type { SliceCreator } from "../types";

export interface SesionSlice {
  usuarios: Usuario[];
  /** Null mientras nadie ingresó; se persiste para sobrevivir a un refresh. */
  sesion: Sesion | null;
  abrirSesion: (sesion: Sesion) => void;
  cerrarSesion: () => void;
  marcarIngreso: (usuarioId: ID, fecha: string) => void;
}

export const createSesionSlice: SliceCreator<SesionSlice> = (set) => ({
  usuarios: USUARIOS_SEED,
  sesion: null,

  abrirSesion: (sesion) => set({ sesion }),
  cerrarSesion: () => set({ sesion: null }),

  marcarIngreso: (usuarioId, fecha) =>
    set((state) => ({
      usuarios: state.usuarios.map((usuario) =>
        usuario.id === usuarioId ? { ...usuario, ultimoIngreso: fecha } : usuario,
      ),
    })),
});
