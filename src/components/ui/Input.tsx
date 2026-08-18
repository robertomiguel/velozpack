"use client";

import type { InputHTMLAttributes } from "react";

export const CLASES_CONTROL =
  "block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-marca-500 disabled:bg-slate-50 disabled:text-slate-500";

export function Input({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${CLASES_CONTROL} ${className}`} />;
}
