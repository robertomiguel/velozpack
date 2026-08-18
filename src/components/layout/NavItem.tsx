"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import type { ItemNavegacion } from "./navegacion";

interface Props {
  item: ItemNavegacion;
  activo: boolean;
  onNavegar?: () => void;
}

export function NavItem({ item, activo, onNavegar }: Props) {
  return (
    <Link
      href={item.href}
      onClick={onNavegar}
      aria-current={activo ? "page" : undefined}
      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
        activo
          ? "bg-marca-600 font-medium text-white"
          : "text-slate-300 hover:bg-slate-800 hover:text-white"
      }`}
    >
      <Icon nombre={item.icono} className="size-4 shrink-0" />
      {item.label}
    </Link>
  );
}
