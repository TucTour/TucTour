"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MONTHS } from "@/data/tuc/destinations";
import { byId } from "@/lib/tuc/catalog";
import { brl } from "@/lib/tuc/engine";
import type { Block } from "@/lib/immersive/conversation";
import { useTrip } from "./state";
import { Button, focusRing } from "./ui";
import { X } from "lucide-react";

/** H6: the conversation as an optional layer over any screen. */
export function TucPanel() {
  const { talk, thinking, tucOpen, setTucOpen, ask, prefs, toggleCompare, compare } = useTrip();
  const [text, setText] = useState("");
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (tucOpen) field.current?.focus();
  }, [tucOpen]);

  useEffect(() => {
    if (!tucOpen) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setTucOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [tucOpen, setTucOpen]);

  if (!tucOpen) return null;

  const open = (id: string) => (
    <Link href={`/viajometro/destino/${id}`} onClick={() => setTucOpen(false)} className={`font-semibold underline ${focusRing}`}>
      Abrir {byId(id)?.name}
    </Link>
  );

  const card = (block: Block) => {
    if ("items" in block) return block.items.map((i) => <p key={i.id}>{open(i.id)} · {i.note}</p>);
    if ("ids" in block)
      return (
        <Button variant="chip" onClick={() => block.ids.forEach((id) => !compare.includes(id) && toggleCompare(id))}>
          Marcar para comparar
        </Button>
      );
    return <p>{open(block.id)}</p>;
  };

  return (
    <aside
      role="dialog"
      aria-label="Conversa com o Tuc"
      className="fixed inset-y-0 right-0 z-40 flex w-full max-w-sm flex-col border-l border-mata/15 bg-white text-mata shadow-2xl"
    >
      <header className="flex items-center gap-3 border-b border-mata/10 p-4">
        <Image src="/viajometro/tuc-pose-look.png" alt="" width={44} height={40} />
        <div className="flex-1">
          <p className="font-titulo text-lg font-semibold">Tuc</p>
          <p className="text-xs">
            Contexto: {MONTHS[prefs.month]} · até {brl(prefs.budget)}
          </p>
        </div>
        <Button variant="chip" onClick={() => setTucOpen(false)}>
          <X className="mr-1 inline size-4" aria-hidden />Fechar
        </Button>
      </header>
      <ol className="flex-1 space-y-3 overflow-y-auto p-4 text-sm" aria-live="polite">
        {talk.messages.map((m, i) => (
          <li key={i} className={m.from === "you" ? "ml-8 rounded-xl bg-mata p-3 text-white" : "mr-8 rounded-xl border border-mata/10 bg-white p-3"}>
            <p>{m.text}</p>
            {m.block && <div className="mt-2 space-y-1">{card(m.block)}</div>}
          </li>
        ))}
        {thinking && <li className="mr-8 rounded-xl border border-mata/10 bg-white p-3 text-mata/60">Tuc está pensando…</li>}
      </ol>
      <div className="border-t border-mata/10 p-4">
        <ul className="flex flex-wrap gap-2">
          {talk.chips.map((c) => (
            <li key={c.label}>
              {c.open ? (
                <Link
                  href={`/viajometro/destino/${c.open.id}${c.open.scene ? `/${c.open.scene}` : ""}`}
                  onClick={() => setTucOpen(false)}
                  className={`block rounded-full border border-mata/25 bg-white px-4 py-2 text-sm ${focusRing}`}
                >
                  {c.label}
                </Link>
              ) : (
                <Button variant="chip" disabled={thinking} onClick={() => ask(c.say ?? c.label)}>
                  {c.label}
                </Button>
              )}
            </li>
          ))}
        </ul>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (thinking || !text.trim()) return;
            ask(text.trim());
            setText("");
          }}
        >
          <input
            ref={field}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Escreva para o Tuc"
            placeholder="Escreva para o Tuc…"
            maxLength={300}
            className={`min-w-0 flex-1 rounded-xl border border-mata/25 bg-white px-3 py-2 ${focusRing}`}
          />
          <Button type="submit" disabled={thinking || !text.trim()}>
            Enviar
          </Button>
        </form>
      </div>
    </aside>
  );
}
