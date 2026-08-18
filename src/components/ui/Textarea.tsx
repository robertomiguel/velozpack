"use client";

import type { TextareaHTMLAttributes } from "react";
import { CLASES_CONTROL } from "./Input";

export function Textarea({
  className = "",
  rows = 3,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea {...props} rows={rows} className={`${CLASES_CONTROL} ${className}`} />
  );
}
