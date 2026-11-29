"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";

/*
  ÍNDICE DO "PERGUNTE AO ESPECIALISTA" COM BUSCA
  Todos os links já vêm escritos na página (o Google enxerga todos). A busca só esconde os que não combinam.
*/

export type ItemDoIndice = { slug: string; titulo: string; endereco: string };
export type DestinoDoIndice = {
  nome: string;
  uf: string;
  emOperacao: boolean;
  viajometroHref?: string | null;
  itens: ItemDoIndice[];
};
export type CorredorDoIndice = { nome: string; destinos: DestinoDoIndice[] };

function semAcento(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function BuscaDePerguntas({ corredores }: { corredores: CorredorDoIndice[] }) {
  const [busca, setBusca] = useState("");
  const termo = semAcento(busca.trim());

  const filtrados = useMemo(() => {
    if (!termo) return corredores;
    return corredores
      .map((corredor) => ({
        ...corredor,
        destinos: corredor.destinos
          .map((destino) => ({
            ...destino,
            itens: semAcento(destino.nome).includes(termo)
              ? destino.itens
              : destino.itens.filter((item) => semAcento(item.titulo).includes(termo)),
          }))
          .filter((destino) => destino.itens.length > 0),
      }))
      .filter((corredor) => corredor.destinos.length > 0);
  }, [corredores, termo]);

  const total = filtrados.reduce((soma, corredor) => soma + corredor.destinos.reduce((s, d) => s + d.itens.length, 0), 0);

  return (
    <div>
      <label htmlFor="busca-especialista" className="sr-only">
        Buscar por destino ou assunto
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-marinho-suave" aria-hidden />
        <input
          id="busca-especialista"
          type="search"
          value={busca}
          onChange={(evento) => setBusca(evento.target.value)}
          placeholder="Busque por destino ou assunto (ex.: Maceió, buggy, maré, transfer)"
          className="w-full rounded-2xl border border-borda bg-white py-3.5 pl-12 pr-4 text-base text-marinho shadow-sm outline-none placeholder:text-marinho-suave/70 focus:border-menta focus:ring-2 focus:ring-menta/30"
        />
      </div>
      <p className="mt-2 text-sm text-marinho-suave" aria-live="polite">
        {termo ? `${total} ${total === 1 ? "página encontrada" : "páginas encontradas"}` : `${total} páginas disponíveis`}
      </p>

      <div className="mt-8 space-y-10">
        {filtrados.map((corredor) => (
          <section key={corredor.nome} aria-label={corredor.nome}>
            <h2 className="font-titulo text-xl font-semibold text-marinho">{corredor.nome}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {corredor.destinos.map((destino) => (
                <div key={destino.nome} className="cartao-solar-interativo p-5">
                  <h3 className="flex flex-wrap items-center gap-2 font-titulo text-lg font-semibold text-marinho">
                    <span>
                      {destino.nome} <span className="text-sm font-semibold text-marinho-suave">({destino.uf})</span>
                    </span>
                    {destino.emOperacao && (
                      <span className="rounded-full bg-menta-claro px-2 py-0.5 text-xs font-bold text-menta-escuro">
                        Bora Viajar! em operação
                      </span>
                    )}
                    {destino.viajometroHref && (
                      <Link
                        href={destino.viajometroHref}
                        className="ml-auto inline-flex items-center rounded-full border border-borda bg-fundo px-2.5 py-0.5 text-xs font-bold text-marinho transition-colors hover:border-menta hover:text-menta-escuro"
                      >
                        Viajômetro →
                      </Link>
                    )}
                  </h3>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {destino.itens.map((item) => (
                      <li key={item.slug}>
                        <Link href={item.endereco} className="link-suave font-semibold text-menta-escuro">
                          {item.titulo}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
        {termo && total === 0 && (
          <p className="cartao-solar p-6 text-center text-marinho-suave">
            Nada encontrado para “{busca}”. Tente o nome de uma cidade ou de um passeio.
          </p>
        )}
      </div>
    </div>
  );
}
