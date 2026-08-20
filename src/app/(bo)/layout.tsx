import type { ReactNode } from "react";
import { GuardRol } from "@/components/auth/GuardRol";
import { AppShell } from "@/components/layout/AppShell";
import { HydrationGate } from "@/components/layout/HydrationGate";
import { ROLES_BACKOFFICE } from "@/types";

/** Backoffice: administración y operación. */
export default function BackofficeLayout({ children }: { children: ReactNode }) {
  return (
    <HydrationGate>
      <GuardRol roles={ROLES_BACKOFFICE}>
        <AppShell>{children}</AppShell>
      </GuardRol>
    </HydrationGate>
  );
}
