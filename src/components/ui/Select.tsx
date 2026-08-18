"use client";

import type { SelectHTMLAttributes } from "react";
import { CLASES_CONTROL } from "./Input";

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  opciones: { value: string; label: string }[];
  placeholder?: string;
}

export function Select({
  opciones,
  placeholder,
  className = "",
  ...props
}: Props) {
  return (
    <select {...props} className={`${CLASES_CONTROL} pr-8 ${className}`}>
      {placeholder && <option value="">{placeholder}</option>}
      {opciones.map((opcion) => (
        <option key={opcion.value} value={opcion.value}>
          {opcion.label}
        </option>
      ))}
    </select>
  );
}
