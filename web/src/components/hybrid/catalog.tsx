"use client";

import { useEffect, useState, type ReactNode } from "react";
import { getCatalog } from "@/api/client";
import { setCatalog, type Catalog } from "@/lib/tuc/catalog";
import { Button } from "./ui";

/**
 * Holds every screen back until the destinations and departure cities are known.
 * The server passes them in when it can reach the API; otherwise the browser asks for them.
 */
export function CatalogProvider({ initial, children }: { initial: Catalog | null; children: ReactNode }) {
  const [catalog, setLoaded] = useState<Catalog | null>(initial);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (catalog) return;
    let current = true;
    getCatalog()
      .then((loaded) => current && setLoaded(loaded))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [catalog, attempt]);

  if (catalog) {
    setCatalog(catalog); // before the children render: the engines read it synchronously
    return children;
  }
  return (
    <div className="mx-auto grid min-h-[60vh] max-w-md place-items-center px-4 text-center">
      {failed ? (
        <div role="alert" className="space-y-4">
          <p className="font-semibold">Não consegui carregar os destinos agora.</p>
          <Button variant="primary" onClick={() => { setFailed(false); setAttempt((n) => n + 1); }}>Tentar de novo</Button>
        </div>
      ) : (
        <p role="status">Carregando destinos…</p>
      )}
    </div>
  );
}
