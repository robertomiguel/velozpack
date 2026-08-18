"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/Toaster";
import { HydrationGate } from "./HydrationGate";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function AppShell({ children }: { children: ReactNode }) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar
        abiertoEnMobile={menuAbierto}
        onCerrar={() => setMenuAbierto(false)}
      />

      <div className="lg:pl-64">
        <Topbar onAbrirMenu={() => setMenuAbierto(true)} />
        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
          <HydrationGate>{children}</HydrationGate>
        </main>
      </div>

      <Toaster />
    </div>
  );
}
