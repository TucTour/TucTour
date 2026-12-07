"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, type ReactNode } from "react";
import { byId } from "@/data/tuc/destinations";
import { useTrip } from "./state";
import { TucPanel } from "./tuc-panel";
import { focusRing } from "./ui";
import { Heart } from "lucide-react";

function Nav() {
  const path = usePathname();
  const { compare } = useTrip();
  const links = [
    { href: "/viajometro", label: "Início" },
    { href: "/viajometro/destinos", label: "Destinos" },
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

/** Tuc waiting in the corner: one tap opens the conversation layer, which stays optional. */
function TucLauncher() {
  const { tucOpen, setTucOpen, compare } = useTrip();
  if (tucOpen) return null;
  return (
    <button
      type="button"
      onClick={() => setTucOpen(true)}
      aria-label="Perguntar ao Tuc"
      className={`group fixed right-4 z-30 grid size-16 cursor-pointer place-items-center rounded-full bg-white shadow-lg ring-1 ring-mata/10 transition-all hover:-translate-y-0.5 active:scale-95 sm:right-6 sm:size-[4.5rem] ${compare.length ? "bottom-24" : "bottom-4 sm:bottom-6"} ${focusRing}`}
    >
      <Image src="/viajometro/tuc-pose-look.png" alt="" width={48} height={44} className="transition-transform group-hover:-rotate-6" />
      <span aria-hidden className="pointer-events-none absolute right-full mr-3 hidden rounded-lg bg-mata px-3 py-2 text-sm font-semibold whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
        Pergunte ao Tuc
      </span>
    </button>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { saved, chosen, setStep } = useTrip();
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
          <Link href="/viajometro" aria-label="TucTour, início" className={`flex items-center ${focusRing}`}>
            <Image src="/viajometro/logo-tuctour-horizontal.png" alt="" width={404} height={180} priority className="-my-2 h-14 w-auto" />
          </Link>
          {/* The current path is only known at request time on dynamic routes. */}
          <Suspense fallback={null}>
            <Nav />
          </Suspense>
          <div className="ml-auto flex items-center gap-3">
            {chosen && (
              <Link href={`/viajometro/destino/${chosen}`} onClick={() => setStep(chosen, 3)} className={`hidden text-sm font-semibold underline sm:block ${focusRing}`}>
                Viagem: {byId(chosen)?.name}
              </Link>
            )}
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
            <p className="inline-flex rounded-lg bg-white px-3 py-1">
              <Image src="/viajometro/logo-tuctour-horizontal.png" alt="TucTour" width={404} height={180} className="h-12 w-auto" />
            </p>
            <p className="mt-4 max-w-md text-sm">Descubra quando ir, para onde e quanto custa viajar pelo Brasil.</p>
          </div>
          <nav aria-label="Rodapé" className="grid grid-cols-2 gap-x-6 gap-y-3 self-start text-sm font-semibold text-white">
            <Link href="/viajometro/destinos" className={`w-fit hover:text-sol ${focusRing}`}>Destinos</Link>
            <Link href="/viajometro#como-funciona" className={`w-fit hover:text-sol ${focusRing}`}>Como funciona a nota</Link>
            <Link href="/viajometro/passeios" className={`w-fit hover:text-sol ${focusRing}`}>Passeios perto de você</Link>
            <Link href="/viajometro/comparar" className={`w-fit hover:text-sol ${focusRing}`}>Comparar</Link>
            <Link href="/privacidade" className={`w-fit hover:text-sol ${focusRing}`}>Privacidade</Link>
            <Link href="/termos" className={`w-fit hover:text-sol ${focusRing}`}>Termos</Link>
            <Link href="/creditos" className={`w-fit hover:text-sol ${focusRing}`}>Créditos</Link>
          </nav>
        </div>
      </footer>

      <TucLauncher />
      <TucPanel />
    </div>
  );
}
