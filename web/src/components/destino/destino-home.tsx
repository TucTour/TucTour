"use client";

import { BadgeCheck, Calendar, Heart, Search, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { DESTINOS, type PasseioDoDestino } from "@/data/destino-home";
import { ORDEM_DOS_BIOMAS, TEMAS, varsDoBioma, type BiomaId } from "@/lib/biomas";

import { CabecalhoDestino, NavegacaoMobile } from "./menu-destino";
import { TucVoo } from "./tuc-voo";
import "./destino-home.css";

const TEMPO_DA_BUSCA_MS = 2800;

function Foto({ src, rotulo, className = "dh-hero-photo" }: { src: string; rotulo: string; className?: string }) {
  return <div role="img" aria-label={rotulo} className={className} style={{ backgroundImage: `url("${src}")` }} />;
}

function CartaoDePasseio({
  passeio,
  href,
  salvo,
  aoSalvar,
}: {
  passeio: PasseioDoDestino;
  href: string;
  salvo: boolean;
  aoSalvar: () => void;
}) {
  return (
    <article className="dh-card">
      <div className="dh-card-photo">
        {passeio.foto ? <Foto src={passeio.foto} rotulo={passeio.titulo} /> : <span className="dh-ph">foto: {passeio.fotoPendente}</span>}
        <button type="button" className="dh-heart" aria-label={salvo ? "Remover dos salvos" : "Salvar passeio"} aria-pressed={salvo} onClick={aoSalvar}>
          <Heart size={18} aria-hidden fill={salvo ? "currentColor" : "none"} />
        </button>
      </div>
      <div style={{ padding: "0 6px", display: "flex", flexDirection: "column", gap: 6 }}>
        <span className="dh-tag">
          <BadgeCheck size={14} aria-hidden />
          Guia Cadastur
        </span>
        <h4 style={{ margin: 0, fontSize: 17, fontWeight: 600, lineHeight: 1.3, textWrap: "pretty" }}>{passeio.titulo}</h4>
        <p style={{ margin: 0, fontSize: 14, color: "var(--tt-muted)" }}>{passeio.meta}</p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 6 }}>
          <span style={{ fontSize: 13, color: "var(--tt-muted)" }}>
            a partir de{" "}
            <strong style={{ fontSize: 18, color: "var(--tt-ink)", fontVariantNumeric: "tabular-nums" }}>{passeio.preco}</strong>
          </span>
          <Link href={href} className="dh-reserve">
            Reservar
          </Link>
        </div>
      </div>
    </article>
  );
}

export function DestinoHome({ biomaInicial = "cerrado" }: { biomaInicial?: BiomaId }) {
  const [bioma, setBioma] = useState<BiomaId>(biomaInicial);
  const [carregando, setCarregando] = useState(false);
  const [busca, setBusca] = useState(DESTINOS[biomaInicial].busca);
  const [aberta, setAberta] = useState(false);
  const [ativa, setAtiva] = useState(0);
  const [salvos, setSalvos] = useState<Set<string>>(new Set());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const tema = TEMAS[bioma];
  const destino = DESTINOS[bioma];
  const vars = useMemo(() => varsDoBioma(bioma), [bioma]);

  function escolher(id: BiomaId) {
    clearTimeout(timer.current);
    setBioma(id);
    setBusca(DESTINOS[id].busca);
    setAberta(false);
    setCarregando(true);
    timer.current = setTimeout(() => setCarregando(false), TEMPO_DA_BUSCA_MS);
  }

  const sugestoes = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return ORDEM_DOS_BIOMAS.filter((id) => id !== "neutro").filter((id) => {
      const d = DESTINOS[id];
      return !q || d.busca.toLowerCase().includes(q) || d.destino.toLowerCase().includes(q) || d.regiao.toLowerCase().includes(q);
    });
  }, [busca]);

  function aoDigitar(tecla: React.KeyboardEvent<HTMLInputElement>) {
    if (tecla.key === "ArrowDown") {
      tecla.preventDefault();
      setAberta(true);
      setAtiva((i) => Math.min(i + 1, sugestoes.length - 1));
    } else if (tecla.key === "ArrowUp") {
      tecla.preventDefault();
      setAtiva((i) => Math.max(i - 1, 0));
    } else if (tecla.key === "Enter") {
      tecla.preventDefault();
      const id = aberta ? sugestoes[ativa] : sugestoes[0];
      if (id) escolher(id);
    } else if (tecla.key === "Escape") {
      setAberta(false);
    }
  }

  function alternarSalvo(titulo: string) {
    setSalvos((atual) => {
      const novo = new Set(atual);
      if (!novo.delete(titulo)) novo.add(titulo);
      return novo;
    });
  }

  const saudacao = bioma === "neutro" ? "Bom dia. Para onde vamos?" : `Bom dia. Bora para ${destino.curto}?`;

  return (
    <div className="dh-root" style={vars as React.CSSProperties} data-bioma={bioma}>
      <div aria-hidden className="dh-texture" />
      <div aria-hidden className="dh-blob" />

      <CabecalhoDestino
        atual="Início"
        lado={
          <span className="dh-pill">
            <span className="dh-dot" />
            {tema.nome}
          </span>
        }
      />

      <main className="dh-main">
        <section className="dh-top">
          <div style={{ display: "flex", flexDirection: "column", gap: 18, paddingTop: 12 }}>
            <p className="dh-eyebrow">{destino.regiao}</p>
            <h1 className="dh-h1 dh-serif">{saudacao}</h1>

            <form
              className="dh-search"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                escolher(sugestoes[0] ?? bioma);
              }}
            >
              <div className="dh-input-wrap">
                <Search size={20} aria-hidden style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "var(--tt-action)" }} />
                <input
                  className="dh-input"
                  aria-label="Buscar destino"
                  role="combobox"
                  aria-expanded={aberta}
                  aria-controls="dh-sugestoes"
                  aria-autocomplete="list"
                  placeholder="Para onde você quer ir?"
                  value={busca}
                  autoComplete="off"
                  onChange={(e) => {
                    setBusca(e.target.value);
                    setAberta(true);
                    setAtiva(0);
                  }}
                  onFocus={() => setAberta(true)}
                  onBlur={() => setTimeout(() => setAberta(false), 120)}
                  onKeyDown={aoDigitar}
                />
                {aberta && sugestoes.length > 0 && (
                  <ul id="dh-sugestoes" role="listbox" className="dh-suggest">
                    {sugestoes.map((id, i) => (
                      <li key={id} role="option" aria-selected={i === ativa} onMouseDown={() => escolher(id)} onMouseEnter={() => setAtiva(i)}>
                        <span className="dh-dot" style={{ background: TEMAS[id].decor }} />
                        {DESTINOS[id].busca}
                        <small>{DESTINOS[id].regiao}</small>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                <div className="dh-field">
                  <Calendar size={18} aria-hidden style={{ flex: "none", color: "var(--tt-muted)" }} />
                  <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
                    <span className="dh-field-label">Datas</span>
                    <span className="dh-field-value">12 – 18 jul</span>
                  </span>
                </div>
                <div className="dh-field">
                  <Users size={18} aria-hidden style={{ flex: "none", color: "var(--tt-muted)" }} />
                  <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
                    <span className="dh-field-label">Viajantes</span>
                    <span className="dh-field-value">2 adultos</span>
                  </span>
                </div>
                <button type="submit" className="dh-cta">
                  Buscar passeios
                </button>
              </div>
            </form>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "var(--tt-muted)" }}>Biomas do Brasil</span>
              <div role="radiogroup" aria-label="Bioma do destino" className="dh-chips">
                {ORDEM_DOS_BIOMAS.map((id) => (
                  <button key={id} type="button" role="radio" aria-checked={id === bioma} className="dh-chip" onClick={() => escolher(id)}>
                    <span className="dh-dot" style={{ background: TEMAS[id].decor }} />
                    {TEMAS[id].nome}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <article className="dh-hero" aria-live="polite">
            {destino.foto ? (
              <Foto src={destino.foto} rotulo={destino.alt} />
            ) : (
              <div className="dh-stripes">
                <span>{destino.alt}</span>
              </div>
            )}
            <div className="dh-hero-shade" />
            <div className="dh-hero-body">
              <span className="dh-hero-badge">
                <span className="dh-dot" />
                {tema.nome} · {destino.uf}
              </span>
              <h2 className="dh-hero-title dh-serif">{destino.destino}</h2>
              <p className="dh-hero-text">{destino.frase}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
                <Link href={destino.href} className="dh-hero-cta">
                  Ver destino
                </Link>
                <span className="dh-hero-epoca">
                  <span>Melhor época</span>
                  <span>{destino.epoca}</span>
                </span>
              </div>
            </div>
          </article>
        </section>

        <section className="dh-section" aria-labelledby="dh-passeios">
          <div className="dh-section-head">
            <h3 id="dh-passeios" className="dh-h3 dh-serif">
              Passeios com guia local
            </h3>
            <Link href="/guias#destinos" style={{ fontSize: 14, fontWeight: 600 }}>
              Ver todos
            </Link>
          </div>

          {carregando ? (
            <div className="dh-loading" role="status" aria-live="polite">
              <TucVoo bioma={bioma} tamanho={64} />
              <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 4, marginTop: 4 }}>
                <strong style={{ fontSize: 15 }}>{bioma === "neutro" ? "Procurando passeios pelo Brasil…" : `Procurando passeios ${destino.em}…`}</strong>
                <span style={{ fontSize: 13, color: "var(--tt-muted)" }}>O Tuc está conferindo guias e datas livres.</span>
              </div>
              <div style={{ marginTop: 18 }}>
                <div className="dh-grid">
                  {["c", "d", undefined].map((perch, i) => (
                    <div key={i} className="dh-skel" data-poleiro={perch} data-poleiro-x={perch ? "0.82" : undefined}>
                      <div style={{ aspectRatio: "16/9", borderRadius: 14 }} />
                      <div style={{ height: 12, width: "70%", borderRadius: 6 }} />
                      <div style={{ height: 10, width: "45%", borderRadius: 6 }} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="dh-grid">
              {destino.passeios.map((p) => (
                <CartaoDePasseio key={`${bioma}-${p.titulo}`} passeio={p} href={destino.href} salvo={salvos.has(p.titulo)} aoSalvar={() => alternarSalvo(p.titulo)} />
              ))}
            </div>
          )}
        </section>
      </main>

      <NavegacaoMobile atual="Início" />
    </div>
  );
}
