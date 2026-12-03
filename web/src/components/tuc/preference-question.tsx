"use client";

import { useState } from "react";
import { track } from "@/lib/tuc/track";
import { Button } from "./ui";

/** Asked once per visit. It stays mounted, so the answer survives screen changes. */
export function PreferenceQuestion() {
  const [answered, setAnswered] = useState(false);

  const answer = (valor: "tuc" | "catalogo") => {
    track("preferencia", { valor });
    setAnswered(true);
  };

  return (
    <section aria-label="Sua preferência" className="mx-auto max-w-6xl px-4 py-6">
      {answered ? (
        <p role="status" className="font-semibold">
          Anotado. Obrigado por contar!
        </p>
      ) : (
        <>
          <p className="font-semibold">Você usou os dois jeitos. Qual prefere para escolher um destino?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="chip" onClick={() => answer("tuc")}>
              Prefiro com o TUC
            </Button>
            <Button variant="chip" onClick={() => answer("catalogo")}>
              Prefiro explorar sozinho
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
