import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { buttonClass } from "@/components/hybrid/button-style";
import { logout } from "../actions";

export default function PainelLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-mata/15 pb-4">
        <nav aria-label="Admin" className="flex gap-4 font-semibold">
          <Link href="/admin">Painel</Link>
          <Link href="/admin/destinos">Destinos</Link>
          <Link href="/admin/lugares">Lugares</Link>
        </nav>
        <form action={logout}>
          <button type="submit" className={buttonClass("ghost")}>
            Sair
          </button>
        </form>
      </header>
      {/* Every page below reads the session, so it renders on request. */}
      <Suspense fallback={<p className="py-6">Carregando…</p>}>{children}</Suspense>
    </>
  );
}
