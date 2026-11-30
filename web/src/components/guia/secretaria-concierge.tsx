"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, MessageCircleHeart, Send, X } from "lucide-react";

import { TextoRico } from "@/components/texto-rico";
import { buscarGuiaPorId, listarPasseiosDoGuia, type Guia, type Passeio } from "@/lib/guias-demo";
import {
  MEMORIA_INICIAL,
  mensagemDeBoasVindas,
  responderPergunta,
  type AcaoDaResposta,
  type ContextoDaSecretaria,
  type MemoriaDaConversa,
} from "@/lib/secretaria-ia";
import { cn } from "@/lib/utils";

/*
  SECRETÁRIA CONCIERGE IA 24H
  Chat flutuante dentro da página do guia (Link da Bio Blindado). Responde o turista a qualquer
  hora com os dados reais da página. Veja as regras em src/lib/secretaria-ia.ts.
*/

type Mensagem = {
  id: number;
  autor: "turista" | "secretaria";
  texto: string;
  acao?: AcaoDaResposta | null;
};

const ATRASO_DE_DIGITACAO_EM_MS = 700;

export function SecretariaConcierge({ guia, passeios }: { guia: Guia; passeios: Passeio[] }) {
  const [aberta, setAberta] = useState(false);
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [sugestoes, setSugestoes] = useState<string[]>([]);
  const [digitando, setDigitando] = useState(false);
  const [texto, setTexto] = useState("");
  const memoria = useRef<MemoriaDaConversa>(MEMORIA_INICIAL);
  const contadorDeIds = useRef(0);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fimDaConversa = useRef<HTMLDivElement | null>(null);

  // Rola a conversa até a última mensagem sempre que algo novo aparece.
  useEffect(() => {
    fimDaConversa.current?.scrollIntoView({ block: "end" });
  }, [mensagens, digitando, aberta]);

  // Limpa o temporizador ao sair da página.
  useEffect(() => {
    return () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    };
  }, []);

  function montarContexto(): ContextoDaSecretaria {
    const parceiros = guia.parceirosDeConfiancaIds
      .map((id) => buscarGuiaPorId(id))
      .filter((parceiro): parceiro is Guia => parceiro !== null);
    return {
      guia,
      passeios,
      parceiros,
      passeiosDosParceiros: parceiros.flatMap((parceiro) => listarPasseiosDoGuia(parceiro.id)),
      agora: new Date(),
    };
  }

  function proximoId() {
    contadorDeIds.current += 1;
    return contadorDeIds.current;
  }

  function abrir() {
    setAberta(true);
    if (mensagens.length === 0) {
      const boasVindas = mensagemDeBoasVindas(montarContexto());
      setMensagens([{ id: proximoId(), autor: "secretaria", texto: boasVindas.texto }]);
      setSugestoes(boasVindas.sugestoes);
    }
  }

  function enviar(pergunta: string) {
    const limpa = pergunta.trim();
    if (!limpa || digitando) return;
    setTexto("");
    setSugestoes([]);
    setMensagens((anteriores) => [...anteriores, { id: proximoId(), autor: "turista", texto: limpa }]);
    setDigitando(true);

    const resposta = responderPergunta(limpa, montarContexto(), memoria.current);
    memoria.current = resposta.memoria;

    // Pequena pausa para parecer uma conversa de verdade.
    temporizador.current = setTimeout(() => {
      setMensagens((anteriores) => [
        ...anteriores,
        { id: proximoId(), autor: "secretaria", texto: resposta.texto, acao: resposta.acao },
      ]);
      setSugestoes(resposta.sugestoes);
      setDigitando(false);
    }, ATRASO_DE_DIGITACAO_EM_MS);
  }

  function executarAcao(acao: AcaoDaResposta) {
    setAberta(false);
    const destino = document.getElementById(acao.tipo === "montar-roteiro" ? "planejar" : "passeios");
    destino?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (!aberta) {
    return (
      <button
        type="button"
        onClick={abrir}
        className="fixed bottom-4 right-4 z-40 flex cursor-pointer items-center gap-3 rounded-full bg-marinho py-2.5 pl-2.5 pr-5 text-left text-white shadow-2xl ring-2 ring-menta transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-menta/60"
        aria-label={`Abrir conversa com a secretária virtual de ${guia.nomeFantasia}`}
      >
        <span className="relative flex size-11 items-center justify-center rounded-full bg-menta text-marinho">
          <Bot className="size-6" aria-hidden />
          <span className="absolute -right-0.5 -top-0.5 size-3.5 rounded-full border-2 border-marinho bg-menta" aria-hidden />
        </span>
        <span>
          <span className="block text-sm font-extrabold leading-tight">Tire suas dúvidas agora</span>
          <span className="block text-xs text-white/80">Secretária de {guia.nomeFantasia} · 24h</span>
        </span>
      </button>
    );
  }

  return (
    <section
      role="dialog"
      aria-label={`Conversa com a secretária virtual de ${guia.nomeFantasia}`}
      className="fixed inset-x-2 bottom-2 z-50 flex max-h-[min(640px,calc(100dvh-1rem))] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-borda sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[400px]"
    >
      <header className="flex items-center gap-3 bg-marinho px-4 py-3 text-white">
        <span className="relative flex size-10 items-center justify-center rounded-full bg-menta text-marinho">
          <Bot className="size-6" aria-hidden />
        </span>
        <div className="flex-1">
          <p className="text-sm font-extrabold leading-tight">Secretária de {guia.nomeFantasia}</p>
          <p className="flex items-center gap-1.5 text-xs text-white/80">
            <span className="size-2 rounded-full bg-menta" aria-hidden />
            Inteligência artificial · online 24h
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAberta(false)}
          className="flex size-9 cursor-pointer items-center justify-center rounded-full hover:bg-white/15"
          aria-label="Fechar conversa"
        >
          <X className="size-5" aria-hidden />
        </button>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto bg-fundo px-4 py-4" aria-live="polite">
        {mensagens.map((mensagem) => (
          <div
            key={mensagem.id}
            className={cn("flex", mensagem.autor === "turista" ? "justify-end" : "justify-start")}
          >
            <div
              className={cn(
                "max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm",
                mensagem.autor === "turista"
                  ? "rounded-br-md bg-menta text-marinho"
                  : "rounded-bl-md bg-white text-marinho ring-1 ring-borda",
              )}
            >
              <TextoRico texto={mensagem.texto} />
              {mensagem.acao && (
                <button
                  type="button"
                  onClick={() => executarAcao(mensagem.acao as AcaoDaResposta)}
                  className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-coral px-4 py-2.5 text-sm font-bold text-white hover:bg-coral-escuro"
                >
                  <MessageCircleHeart className="size-4" aria-hidden />
                  {mensagem.acao.rotulo}
                </button>
              )}
            </div>
          </div>
        ))}
        {digitando && (
          <div className="flex justify-start" aria-label="A secretária está digitando">
            <div className="flex gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3 ring-1 ring-borda">
              <span className="size-2 animate-bounce rounded-full bg-marinho-suave [animation-delay:-0.3s]" />
              <span className="size-2 animate-bounce rounded-full bg-marinho-suave [animation-delay:-0.15s]" />
              <span className="size-2 animate-bounce rounded-full bg-marinho-suave" />
            </div>
          </div>
        )}
        <div ref={fimDaConversa} />
      </div>

      {sugestoes.length > 0 && !digitando && (
        <ul className="flex gap-2 overflow-x-auto border-t border-borda bg-white px-3 py-2" aria-label="Sugestões de pergunta">
          {sugestoes.map((sugestao) => (
            <li key={sugestao} className="shrink-0">
              <button
                type="button"
                onClick={() => enviar(sugestao)}
                className="cursor-pointer rounded-full bg-menta-claro px-3 py-1.5 text-xs font-semibold text-marinho ring-1 ring-menta/40 hover:bg-menta"
              >
                {sugestao}
              </button>
            </li>
          ))}
        </ul>
      )}

      <form
        onSubmit={(evento) => {
          evento.preventDefault();
          enviar(texto);
        }}
        className="flex items-center gap-2 border-t border-borda bg-white p-3"
      >
        <input
          type="text"
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          placeholder="Escreva sua dúvida..."
          aria-label="Escreva sua dúvida para a secretária"
          className="h-11 flex-1 rounded-xl border border-borda bg-fundo px-3 text-sm text-marinho focus:border-menta focus:outline-none focus:ring-2 focus:ring-menta/30"
        />
        <button
          type="submit"
          disabled={!texto.trim() || digitando}
          className="flex size-11 cursor-pointer items-center justify-center rounded-xl bg-coral text-white hover:bg-coral-escuro disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Enviar pergunta"
        >
          <Send className="size-5" aria-hidden />
        </button>
      </form>
    </section>
  );
}
