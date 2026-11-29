import { CheckCircle2, CloudRain, Sun } from "lucide-react";

import { cn } from "@/lib/utils";

/** Selo visual dos meses (gold / mid / low) sem emojis, alinhado à spec de acessibilidade. */
export function SeloStatusMes({ status, rotulo }: { status: "gold" | "mid" | "low"; rotulo: string }) {
  const Icone = status === "gold" ? CheckCircle2 : status === "mid" ? Sun : CloudRain;
  const cores =
    status === "gold"
      ? "bg-menta-claro text-menta-escuro ring-menta/40"
      : status === "mid"
        ? "bg-coral-claro text-coral-escuro ring-dourado/40"
        : "bg-fundo text-marinho-suave ring-borda";

  return (
    <span
      className={cn(
        "inline-flex max-w-[11rem] items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ring-1",
        cores,
      )}
    >
      <Icone className="size-3.5 shrink-0" aria-hidden />
      <span className="leading-tight">{rotulo}</span>
    </span>
  );
}