"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, type ReactNode } from "react";
import credits from "@/data/tuc/credits.json";
import { byId } from "@/data/tuc/destinations";
import { useTrip } from "./state";
import { TucPanel } from "./tuc-panel";
import { Button, focusRing } from "./ui";
import { Heart } from "lucide-react";

function Nav() {
  const path = usePathname();
  const { compare } = useTrip();
  const links = [
    { href: "/viajometro", label: "Início" },
    { href: "/viajometro/destinos", label: "Destinos" },
    { href: "/viajometro#calendario", label: "Calendário" },
    { href: "/viajometro/comparar", label: compare.length ? `Comparar (${compare.length})` : "Comparar" },
  ];
  return <Links links={links} path={path} />;
}

function Links({ links, path }: { links: { href: string; label: string }[]; path: string }) {
  return (
    <nav aria-label="Principal" className="order-last flex w-full gap-4 overflow-x-auto text-sm font-semibold sm:order-none sm:ml-4 sm:w-auto">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={path === l.href ? "page" : undefined}
          className={`whitespace-nowrap py-1 aria-[current=page]:border-b-2 aria-[current=page]:border-brasa ${focusRing}`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { saved, tucOpen, setTucOpen, chosen } = useTrip();
  const header = useRef<HTMLElement>(null);
  // The header wraps on small screens; sticky bars below it (city steps) follow its real height.
  useEffect(() => {
    const el = header.current;
    if (!el) return;
    const sync = () => document.documentElement.style.setProperty("--shell-h", `${el.offsetHeight}px`);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="min-h-screen bg-white text-mata">
      <header ref={header} className="sticky top-0 z-30 border-b border-mata/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Link href="/viajometro" className={`flex items-center gap-2 ${focusRing}`}>
            <Image src="/viajometro/tuc-perched-official.png" alt="" width={34} height={32} />
            <span className="font-titulo text-xl font-semibold">Viajômetro</span>
          </Link>
          {/* The current path is only known at request time on dynamic routes. */}
          <Suspense fallback={null}>
            <Nav />
          </Suspense>
          <div className="ml-auto flex items-center gap-3">
            {chosen && (
              <Link href={`/viajometro/destino/${chosen}#planejar`} className={`hidden text-sm font-semibold underline sm:block ${focusRing}`}>
                Viagem: {byId(chosen)?.name}
              </Link>
            )}
            <Button variant="chip" pressed={tucOpen} onClick={() => setTucOpen(!tucOpen)}>
              Perguntar ao Tuc
            </Button>
            <span className="inline-flex items-center gap-1 text-sm font-semibold" aria-label={`${saved.length} destinos na lista Quero ir`}>
              <Heart className="size-4" fill={saved.length ? "currentColor" : "none"} aria-hidden />{saved.length}
            </span>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="relative isolate mt-24 overflow-hidden bg-mata-fundo text-white/80">
        <div aria-hidden className="cobogo absolute inset-y-0 right-0 -z-10 w-1/2 text-white/6 [mask-image:linear-gradient(to_left,black,transparent)]" />
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="flex items-center gap-2 text-white">
              <Image src="/viajometro/tuc-perched-official.png" alt="" width={34} height={32} />
              <span className="font-titulo text-2xl font-semibold">Viajômetro</span>
            </p>
            <p className="mt-4 max-w-md text-sm">Protótipo demonstrativo: preços, clima e notas são ilustrativos. Nada é reservado.</p>
          </div>
          <nav aria-label="Rodapé" className="grid grid-cols-2 gap-x-6 gap-y-3 self-start text-sm font-semibold text-white">
            <Link href="/viajometro/destinos" className={`w-fit hover:text-sol ${focusRing}`}>Destinos</Link>
            <Link href="/viajometro#como-funciona" className={`w-fit hover:text-sol ${focusRing}`}>Como funciona a nota</Link>
            <Link href="/viajometro/passeios" className={`w-fit hover:text-sol ${focusRing}`}>Passeios perto de você</Link>
            <Link href="/viajometro/comparar" className={`w-fit hover:text-sol ${focusRing}`}>Comparar</Link>
            <Link href="/privacidade" className={`w-fit hover:text-sol ${focusRing}`}>Privacidade</Link>
            <Link href="/termos" className={`w-fit hover:text-sol ${focusRing}`}>Termos</Link>
          </nav>
          <details className="border-t border-white/15 pt-6 text-sm lg:col-span-2">
            <summary className={`w-fit cursor-pointer ${focusRing}`}>Créditos das fotos (Wikimedia Commons)</summary>
            <ul className="mt-3 grid gap-1 text-white/70 sm:grid-cols-2 lg:grid-cols-3">
              {credits.map((c) => (
                <li key={c.file}>
                  <a href={c.source} target="_blank" rel="noreferrer" className="underline">
                    {c.artist}
                  </a>{" "}
                  · {c.license}
                </li>
              ))}
            </ul>
          </details>
        </div>
      </footer>

      <TucPanel />
    </div>
  );
}
