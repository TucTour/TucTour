"use client";

import { useState } from "react";
import { track } from "@/lib/tuc/track";
import { Button } from "./ui";

export function KnownQuestion({ destinationId }: { destinationId: string }) {
  const [answered, setAnswered] = useState(false);

  if (answered) {
    return (
      <p role="status" className="text-sm">
        Anotado!
      </p>
    );
  }

  const answer = (valor: "sim" | "nao") => {
    track("ja_conhecia", { destino: destinationId, valor });
    setAnswered(true);
  };

  return (
    <div role="group" aria-label="Você já conhecia este lugar?">
      <p className="mb-2 text-sm font-semibold">Você já conhecia este lugar?</p>
      <div className="flex gap-2">
        <Button variant="chip" onClick={() => answer("sim")}>
          Já conhecia
        </Button>
        <Button variant="chip" onClick={() => answer("nao")}>
          Não conhecia
        </Button>
      </div>
    </div>
  );
}
