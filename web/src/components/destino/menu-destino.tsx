import { Compass, Gauge, House, Route, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import "./destino-home.css";

export type ItemDoMenu = { rotulo: string; href: string; icone: typeof House };

/** Menu do design: Início, Explorar, Viajômetro, Roteiro (e Perfil só na barra do celular). */
export const ITENS_DO_MENU: ItemDoMenu[] = [
  { rotulo: "Início", href: "/", icone: House },
  { rotulo: "Explorar", href: "/guias#destinos", icone: Compass },
  { rotulo: "Viajômetro", href: "/viajometro", icone: Gauge },
  { rotulo: "Roteiro", href: "/planejador-inteligente", icone: Route },
];
const ITEM_PERFIL: ItemDoMenu = { rotulo: "Perfil", href: "/guias", icone: User };

export function CabecalhoDestino({ atual, lado }: { atual: string; lado?: ReactNode }) {
  return (
    <header className="dh-header">
      <Link href="/" aria-label="TucTour, página inicial" style={{ display: "block", lineHeight: 0 }}>
        <Image
          src="/viajometro/logo-tuctour-horizontal.png"
          alt="TucTour"
          width={404}
          height={180}
          priority
          style={{ height: 34, width: "auto" }}
        />
      </Link>
      <nav aria-label="Menu principal" className="dh-nav-desk">
        {ITENS_DO_MENU.map((item) => (
          <Link key={item.href} href={item.href} className="dh-nav-link" aria-current={item.rotulo === atual ? "page" : undefined}>
            {item.rotulo}
          </Link>
        ))}
      </nav>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {lado}
        <Link href={ITEM_PERFIL.href} aria-label="Perfil e área do guia" className="dh-avatar">
          <User size={20} aria-hidden />
        </Link>
      </div>
    </header>
  );
}

export function NavegacaoMobile({ atual }: { atual: string }) {
  return (
    <nav aria-label="Navegação principal" className="dh-mobile-nav">
      <div>
        {[...ITENS_DO_MENU, ITEM_PERFIL].map(({ rotulo, href, icone: Icone }) => (
          <Link key={href} href={href} className="dh-tab" aria-current={rotulo === atual ? "page" : undefined}>
            <Icone size={22} aria-hidden />
            <span>{rotulo}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
