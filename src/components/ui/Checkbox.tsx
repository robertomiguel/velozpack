"use client";

import type { InputHTMLAttributes } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  descripcion?: string;
}

export function Checkbox({ label, descripcion, className = "", ...props }: Props) {
  return (
    <label className={`flex items-start gap-2.5 ${className}`}>
      <input
        type="checkbox"
        {...props}
        className="mt-0.5 size-4 rounded border-slate-300 text-marca-600 focus:ring-marca-500"
      />
      <span className="text-sm text-slate-700">
        {label}
        {descripcion && (
          <span className="block text-xs text-slate-400">{descripcion}</span>
        )}
      </span>
    </label>
  );
}
