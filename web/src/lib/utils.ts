import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Junta classes de estilo sem conflito (padrão do Shadcn/UI). */
export function cn(...entradas: ClassValue[]) {
  return twMerge(clsx(entradas));
}
