"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, authApi, inicioDeSesion } from "@/api";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { useAppStore } from "@/store/useAppStore";
import { ROLES_USUARIO } from "@/types";

export function IngresoScreen() {
  const router = useRouter();
  const sesion = useAppStore((state) => state.sesion);
  const usuarios = useAppStore((state) => state.usuarios);

  const [identificacion, setIdentificacion] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [entrando, setEntrando] = useState(false);
  const [verDemo, setVerDemo] = useState(false);

  // Con la sesión abierta no tiene sentido quedarse acá.
  useEffect(() => {
    if (sesion) router.replace(inicioDeSesion(sesion));
  }, [sesion, router]);

  const ingresar = async () => {
    setEntrando(true);
    setError(null);
    try {
      const abierta = await authApi.ingresar(identificacion, clave);
      router.replace(inicioDeSesion(abierta));
    } catch (problema) {
      setError(
        problema instanceof ApiError ? problema.message : "No se pudo ingresar.",
      );
      setEntrando(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col justify-center bg-slate-100 px-4 py-10">
      <div className="mx-auto w-full max-w-sm">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-marca-600 text-base font-bold text-white">
            VP
          </span>
          <div className="leading-tight">
            <p className="text-lg font-semibold text-slate-900">VelozPack</p>
            <p className="text-sm text-slate-500">Gestión de cadetería</p>
          </div>
        </div>

        <form
          onSubmit={(evento) => {
            evento.preventDefault();
            void ingresar();
          }}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <Field
            label="Usuario"
            htmlFor="usuario"
            requerido
            ayuda="También podés entrar con tu correo."
          >
            <Input
              id="usuario"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={identificacion}
              onChange={(e) => setIdentificacion(e.target.value)}
              placeholder="admin"
            />
          </Field>

          <Field label="Contraseña" htmlFor="clave" requerido>
            <Input
              id="clave"
              type="password"
              autoComplete="current-password"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              placeholder="••••••••"
            />
          </Field>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-inset ring-red-200">
              {error}
            </p>
          )}

          <Button type="submit" cargando={entrando} className="w-full">
            Ingresar
          </Button>
        </form>

        <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-4">
          <button
            type="button"
            onClick={() => setVerDemo((abierto) => !abierto)}
            className="flex w-full items-center justify-between text-left text-sm font-medium text-slate-700"
          >
            Usuarios de demostración
            <span className="text-xs text-slate-400">
              {verDemo ? "Ocultar" : "Ver"}
            </span>
          </button>

          {verDemo && (
            <div className="mt-3 space-y-1.5">
              <p className="text-xs text-slate-500">
                El usuario y la contraseña son iguales:{" "}
                <code className="font-mono">admin</code> /{" "}
                <code className="font-mono">admin</code>.
              </p>
              {usuarios.map((usuario) => (
                <button
                  key={usuario.id}
                  type="button"
                  onClick={() => {
                    setIdentificacion(usuario.usuario);
                    setClave(usuario.clave);
                    setError(null);
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left hover:bg-slate-50"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm text-slate-800">
                      <code className="font-mono">{usuario.usuario}</code>
                      <span className="text-slate-400"> · {usuario.nombre}</span>
                    </span>
                    <span className="block truncate text-xs text-slate-500">
                      {usuario.email}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {ROLES_USUARIO.find((r) => r.value === usuario.rol)?.label}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-slate-400">
          MVP · autenticación simulada, datos locales del navegador
        </p>
      </div>
    </main>
  );
}
