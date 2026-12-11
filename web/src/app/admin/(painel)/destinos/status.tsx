"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/hybrid/ui";
import { changeStatus, type Step } from "./actions";

export function Status({ id, updatedAt, published, everPublished }: { id: string; updatedAt: string; published: boolean; everPublished: boolean }) {
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();
  const run = (step: Step) => start(async () => setError(await changeStatus(id, updatedAt, step)));

  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="font-semibold">{published ? "Publicado" : "Rascunho"}</p>
      <Button variant={published ? "ghost" : "primary"} disabled={pending} onClick={() => run(published ? "unpublish" : "publish")}>
        {published ? "Despublicar" : "Publicar"}
      </Button>
      {!everPublished && (
        <Button variant="ghost" disabled={pending} onClick={() => (confirming ? run("delete") : setConfirming(true))}>
          {confirming ? "Excluir mesmo" : "Excluir"}
        </Button>
      )}
      {error && (
        <p role="alert" className="w-full font-semibold text-urucum">
          {error}
        </p>
      )}
    </div>
  );
}
