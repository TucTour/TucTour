"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Check,
  CheckCheck,
  Circle,
  ImagePlus,
  Mic,
  MicOff,
  Pencil,
  RotateCcw,
  Send,
  Square,
} from "lucide-react";

import { Logo } from "@/components/logo";
import { TextoRico } from "@/components/texto-rico";
import { Button } from "@/components/ui/button";
import { gerarIdCurto, reduzirImagem, salvarEdicoes } from "@/lib/edicoes-do-guia";
import type { Guia } from "@/lib/guias-demo";
import {
  TEXTO_DE_EXEMPLO,
  TRANSCRICAO_DE_EXEMPLO,
  iniciarConversa,
  montarPasseioCriado,
  processarEntrada,
  resumirFicha,
  type EstadoPingPong,
} from "@/lib/onboarding-pingpong";
import { cn } from "@/lib/utils";

/*
  SIMULADOR DO ONBOARDING PING-PONG NO WHATSAPP
  A secretária conversa com o guia fazendo UMA pergunta por vez. O guia pode escrever, colar um texto
  que já usa com os clientes, mandar um áudio (transcrito) ou enviar uma foto. No fim, o passeio é
  gravado na página do guia (nesta demonstração, no navegador) e ele pode ajustar tudo no Modo Edição Fácil.
  As regras da conversa ficam em src/lib/onboarding-pingpong.ts.
*/

type Balao = {
  id: number;
  autor: "secretaria" | "guia";
  texto: string;
  foto?: string;
  viaAudio?: boolean;
};

const PAUSA_ENTRE_BALOES_EM_MS = 850;

/* ---- Reconhecimento de voz do navegador (existe no Chrome e no Edge) ---- */

type ResultadoDeVoz = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type ReconhecedorDeVoz = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((evento: ResultadoDeVoz) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type ConstrutorDeReconhecedor = new () => ReconhecedorDeVoz;

function obterConstrutorDeVoz(): ConstrutorDeReconhecedor | null {
  if (typeof window === "undefined") return null;
  const janela = window as unknown as {
    SpeechRecognition?: ConstrutorDeReconhecedor;
    webkitSpeechRecognition?: ConstrutorDeReconhecedor;
  };
  return janela.SpeechRecognition ?? janela.webkitSpeechRecognition ?? null;
}

function assinarNada() {
  return () => {};
}

export function SimuladorWhatsApp({ guia }: { guia: Guia }) {
  const [inicio] = useState(() => iniciarConversa(guia));
  const [estado, setEstado] = useState<EstadoPingPong>(inicio.estado);
  const [baloes, setBaloes] = useState<Balao[]>(() =>
    inicio.mensagens.map((texto, indice) => ({ id: indice + 1, autor: "secretaria" as const, texto })),
  );
  const [digitando, setDigitando] = useState(false);
  const [texto, setTexto] = useState("");
  const [viaAudio, setViaAudio] = useState(false);
  const [gravando, setGravando] = useState(false);
  const [concluido, setConcluido] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const contadorDeIds = useRef(inicio.mensagens.length);
  const temporizadores = useRef<ReturnType<typeof setTimeout>[]>([]);
  const fimDaConversa = useRef<HTMLDivElement | null>(null);
  const seletorDeFoto = useRef<HTMLInputElement | null>(null);
  const reconhecedor = useRef<ReconhecedorDeVoz | null>(null);

  // Só sabemos se o navegador entende voz depois de abrir a página (evita diferença com o servidor).
  const temMicrofone = useSyncExternalStore(
    assinarNada,
    () => obterConstrutorDeVoz() !== null,
    () => false,
  );

  // Rola a conversa até a última mensagem.
  useEffect(() => {
    fimDaConversa.current?.scrollIntoView({ block: "end" });
  }, [baloes, digitando]);

  // Limpa temporizadores e microfone ao sair da página.
  useEffect(() => {
    const lista = temporizadores.current;
    return () => {
      lista.forEach((tempo) => clearTimeout(tempo));
      reconhecedor.current?.stop();
    };
  }, []);

  function proximoId() {
    contadorDeIds.current += 1;
    return contadorDeIds.current;
  }

  /** Mostra os balões da secretária um de cada vez, com o "digitando..." entre eles. */
  function mostrarMensagensDaSecretaria(mensagens: string[], aoTerminar?: () => void) {
    setDigitando(true);
    mensagens.forEach((mensagem, indice) => {
      const tempo = setTimeout(
        () => {
          setBaloes((anteriores) => [...anteriores, { id: proximoId(), autor: "secretaria", texto: mensagem }]);
          if (indice === mensagens.length - 1) {
            setDigitando(false);
            aoTerminar?.();
          }
        },
        PAUSA_ENTRE_BALOES_EM_MS * (indice + 1),
      );
      temporizadores.current.push(tempo);
    });
  }

  /** Grava o passeio e os dados do guia na página dele (nesta demonstração, no navegador). */
  function gravarNaPagina(estadoFinal: EstadoPingPong): string | null {
    const rascunho = estadoFinal.rascunho;
    const passeio = montarPasseioCriado(rascunho, guia);
    const resultado = salvarEdicoes(guia.handle, (antes) => ({
      ...antes,
      nomeFantasia: rascunho.nomeFantasia ?? antes.nomeFantasia,
      apresentacao: rascunho.bio ?? antes.apresentacao,
      passeiosCriados: [...(antes.passeiosCriados ?? []), passeio],
      midiasExtras: rascunho.fotoVeiculo
        ? [
            ...(antes.midiasExtras ?? []),
            {
              tipo: "foto" as const,
              url: rascunho.fotoVeiculo,
              legenda: `Veículo de ${rascunho.nomeFantasia ?? guia.nomeFantasia}`,
              chave: gerarIdCurto("x"),
              extra: true,
            },
          ]
        : antes.midiasExtras,
    }));
    return resultado.ok ? null : resultado.erro;
  }

  function enviar(entrada: { texto?: string; foto?: string }) {
    const textoLimpo = (entrada.texto ?? "").trim();
    if ((!textoLimpo && !entrada.foto) || digitando || concluido) return;
    setAviso(null);

    pararMicrofone();
    setBaloes((anteriores) => [
      ...anteriores,
      {
        id: proximoId(),
        autor: "guia",
        texto: textoLimpo,
        foto: entrada.foto,
        viaAudio: viaAudio && Boolean(textoLimpo),
      },
    ]);
    setTexto("");

    const saida = processarEntrada(
      estado,
      { texto: textoLimpo, foto: entrada.foto, viaAudio: viaAudio && Boolean(textoLimpo) },
      guia,
    );
    setViaAudio(false);
    setEstado(saida.estado);

    if (saida.concluido) {
      const erro = gravarNaPagina(saida.estado);
      const mensagens = erro ? [...saida.mensagens, `⚠️ ${erro}`] : saida.mensagens;
      mostrarMensagensDaSecretaria(mensagens, () => setConcluido(true));
      return;
    }
    mostrarMensagensDaSecretaria(saida.mensagens);
  }

  async function aoEscolherFoto(arquivo: File | undefined) {
    if (!arquivo) return;
    try {
      const imagem = await reduzirImagem(arquivo);
      enviar({ texto: texto.trim() ? texto : undefined, foto: imagem });
    } catch (erro) {
      setAviso(erro instanceof Error ? erro.message : "Não consegui abrir essa foto. Tente outra.");
    }
  }

  function pararMicrofone() {
    reconhecedor.current?.stop();
    reconhecedor.current = null;
    setGravando(false);
  }

  function alternarMicrofone() {
    if (gravando) {
      pararMicrofone();
      return;
    }
    const Construtor = obterConstrutorDeVoz();
    if (!Construtor) return;
    setAviso(null);
    const voz = new Construtor();
    voz.lang = "pt-BR";
    voz.continuous = true;
    voz.interimResults = false;
    voz.onresult = (evento) => {
      const frases = Array.from(evento.results).map((resultado) => resultado[0]?.transcript ?? "");
      setTexto(frases.join(" ").trim());
      setViaAudio(true);
    };
    voz.onerror = () => {
      setAviso("Não consegui ouvir o microfone. Confira a permissão do navegador ou cole a transcrição do áudio.");
      setGravando(false);
    };
    voz.onend = () => setGravando(false);
    reconhecedor.current = voz;
    setGravando(true);
    voz.start();
  }

  function recomecar() {
    temporizadores.current.forEach((tempo) => clearTimeout(tempo));
    temporizadores.current = [];
    pararMicrofone();
    const novo = iniciarConversa(guia);
    contadorDeIds.current = novo.mensagens.length;
    setEstado(novo.estado);
    setBaloes(novo.mensagens.map((mensagem, indice) => ({ id: indice + 1, autor: "secretaria", texto: mensagem })));
    setDigitando(false);
    setTexto("");
    setViaAudio(false);
    setConcluido(false);
    setAviso(null);
  }

  const ficha = resumirFicha(estado.rascunho, estado.puladas);
  const passo = estado.passo;
  const atalhos: string[] = [];
  if (!digitando && !concluido) {
    if (passo === "valoresSazonais") atalhos.push("Sim, pode usar");
    if (passo === "vespera" || passo === "foto" || passo === "bio") atalhos.push("Pular");
    if (passo === "modalidade") atalhos.push("Privativo", "Compartilhado");
    if (passo === "embarque") atalhos.push("Busco no hotel", "Ponto de encontro fixo");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,440px)_1fr] lg:items-start">
      {/* ---------- O celular ---------- */}
      <section
        aria-label="Conversa de WhatsApp (simulação)"
        className="mx-auto flex h-[min(720px,calc(100dvh-6rem))] w-full max-w-[440px] flex-col overflow-hidden rounded-[2rem] border-8 border-marinho bg-white shadow-2xl"
      >
        <header className="flex items-center gap-3 bg-marinho px-4 py-3 text-white">
          <Logo
            formato="quadrada"
            decorativa
            className="size-10 shrink-0 rounded-full ring-1 ring-dourado/50"
          />
          <div className="flex-1">
            <p className="text-sm font-extrabold leading-tight">Secretária Bora Viajar!</p>
            <p className="text-xs text-white/80">{digitando ? "digitando..." : "online · conta oficial"}</p>
          </div>
          <button
            type="button"
            onClick={recomecar}
            className="flex size-9 cursor-pointer items-center justify-center rounded-full hover:bg-white/15"
            aria-label="Recomeçar a conversa"
            title="Recomeçar a conversa"
          >
            <RotateCcw className="size-4" aria-hidden />
          </button>
        </header>

        <div className="flex-1 space-y-2.5 overflow-y-auto bg-[#EFEAE2] px-3 py-4" aria-live="polite">
          {baloes.map((balao) => (
            <div key={balao.id} className={cn("flex", balao.autor === "guia" ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[86%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed text-marinho shadow-sm",
                  balao.autor === "guia" ? "rounded-br-md bg-[#D9FDD3]" : "rounded-bl-md bg-white",
                )}
              >
                {balao.viaAudio && (
                  <p className="mb-1 flex items-center gap-1 text-xs font-bold text-marinho-suave">
                    <Mic className="size-3.5" aria-hidden /> Áudio transcrito
                  </p>
                )}
                {balao.foto && (
                  // eslint-disable-next-line @next/next/no-img-element -- foto enviada pelo guia (base64), não passa pelo otimizador
                  <img src={balao.foto} alt="Foto enviada pelo guia" className="mb-1.5 max-h-48 w-full rounded-xl object-cover" />
                )}
                {balao.texto && <TextoRico texto={balao.texto} />}
                {balao.autor === "guia" && (
                  <CheckCheck className="ml-auto mt-0.5 size-4 text-[#53BDEB]" aria-label="Enviado e lido" />
                )}
              </div>
            </div>
          ))}
          {digitando && (
            <div className="flex justify-start" aria-label="A secretária está digitando">
              <div className="flex gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-sm">
                <span className="size-2 animate-bounce rounded-full bg-marinho-suave [animation-delay:-0.3s]" />
                <span className="size-2 animate-bounce rounded-full bg-marinho-suave [animation-delay:-0.15s]" />
                <span className="size-2 animate-bounce rounded-full bg-marinho-suave" />
              </div>
            </div>
          )}
          {concluido && (
            <div className="space-y-2 rounded-2xl bg-white p-4 text-center shadow-sm ring-2 ring-menta">
              <p className="text-sm font-extrabold text-marinho">Tudo pronto! 🎉</p>
              <Button asChild variant="conversao" size="padrao" className="w-full">
                <Link href={`/@${guia.handle}`}>Ver minha página</Link>
              </Button>
              <Button asChild variant="contorno" size="padrao" className="w-full">
                <Link href={`/@${guia.handle}?editar=1`}>
                  <Pencil className="size-4" aria-hidden /> Abrir o Modo Edição Fácil
                </Link>
              </Button>
              <button
                type="button"
                onClick={recomecar}
                className="cursor-pointer text-xs font-semibold text-marinho-suave underline underline-offset-2"
              >
                Fazer outro passeio
              </button>
            </div>
          )}
          <div ref={fimDaConversa} />
        </div>

        {aviso && (
          <p role="alert" className="bg-coral-claro px-4 py-2 text-xs font-semibold text-marinho">
            {aviso}
          </p>
        )}

        {atalhos.length > 0 && (
          <ul className="flex gap-2 overflow-x-auto bg-white px-3 pt-2" aria-label="Respostas rápidas">
            {atalhos.map((atalho) => (
              <li key={atalho} className="shrink-0">
                <button
                  type="button"
                  onClick={() => enviar({ texto: atalho })}
                  className="cursor-pointer rounded-full bg-menta-claro px-3 py-1.5 text-xs font-semibold text-marinho ring-1 ring-menta/40 hover:bg-menta"
                >
                  {atalho}
                </button>
              </li>
            ))}
          </ul>
        )}

        <form
          onSubmit={(evento) => {
            evento.preventDefault();
            enviar({ texto });
          }}
          className="flex items-end gap-2 bg-white p-3"
        >
          <input
            ref={seletorDeFoto}
            type="file"
            accept="image/*"
            className="sr-only"
            tabIndex={-1}
            onChange={(evento) => {
              void aoEscolherFoto(evento.target.files?.[0]);
              evento.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => seletorDeFoto.current?.click()}
            disabled={digitando || concluido}
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-marinho-suave hover:bg-fundo disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Enviar uma foto"
            title="Enviar uma foto"
          >
            <ImagePlus className="size-5" aria-hidden />
          </button>
          <textarea
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            onKeyDown={(evento) => {
              if (evento.key === "Enter" && !evento.shiftKey) {
                evento.preventDefault();
                enviar({ texto });
              }
            }}
            rows={texto.includes("\n") || texto.length > 60 ? 4 : 1}
            disabled={digitando || concluido}
            placeholder={
              concluido
                ? "Conversa concluída"
                : digitando
                  ? "Digitando..."
                  : viaAudio
                    ? "Confira o áudio e envie"
                    : "Sua resposta..."
            }
            aria-label="Sua resposta para a secretária"
            className="min-h-11 flex-1 resize-none rounded-xl border border-borda bg-fundo px-3 py-2.5 text-sm text-marinho focus:border-menta focus:outline-none focus:ring-2 focus:ring-menta/30 disabled:opacity-60"
          />
          {temMicrofone && (
            <button
              type="button"
              onClick={alternarMicrofone}
              disabled={digitando || concluido}
              className={cn(
                "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl disabled:cursor-not-allowed disabled:opacity-40",
                gravando ? "animate-pulse bg-coral text-white" : "text-marinho-suave hover:bg-fundo",
              )}
              aria-label={gravando ? "Parar de gravar" : "Falar em vez de escrever"}
              title={gravando ? "Parar de gravar" : "Falar em vez de escrever"}
            >
              {gravando ? <Square className="size-5" aria-hidden /> : <Mic className="size-5" aria-hidden />}
            </button>
          )}
          <button
            type="submit"
            disabled={(!texto.trim() && !gravando) || digitando || concluido}
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-coral text-white hover:bg-coral-escuro disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Enviar resposta"
          >
            <Send className="size-5" aria-hidden />
          </button>
        </form>
      </section>

      {/* ---------- Painel lateral: ficha e atalhos de teste ---------- */}
      <aside className="space-y-6">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-borda">
          <h2 className="text-lg font-extrabold text-marinho">Ficha do passeio (ao vivo)</h2>
          <p className="mt-1 text-sm text-marinho-suave">
            Veja a secretária preenchendo a ficha enquanto vocês conversam. Ela só pergunta o que ainda falta.
          </p>
          <ul className="mt-4 space-y-2.5">
            {ficha.map((item) => (
              <li key={item.rotulo} className="flex items-start gap-2.5 text-sm">
                {item.valor ? (
                  <Check className="mt-0.5 size-4 shrink-0 text-menta" aria-label="Preenchido" />
                ) : (
                  <Circle className="mt-0.5 size-4 shrink-0 text-borda" aria-label="Ainda falta" />
                )}
                <span className="font-semibold text-marinho">{item.rotulo}:</span>
                <span className={cn("flex-1", item.valor ? "text-marinho" : "text-marinho-suave")}>
                  {item.valor ?? "ainda falta"}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-marinho p-5 text-white">
          <h2 className="text-lg font-extrabold">Teste rápido</h2>
          <p className="mt-1 text-sm text-white/80">
            Nenhuma digitação necessária: toque num exemplo, confira o texto no campo e envie.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="acao"
              size="padrao"
              disabled={digitando || concluido}
              onClick={() => {
                setTexto(TEXTO_DE_EXEMPLO);
                setViaAudio(false);
              }}
            >
              Usar texto de exemplo
            </Button>
            <Button
              type="button"
              variant="contorno"
              size="padrao"
              className="border-white/60 bg-transparent text-white hover:bg-white/10"
              disabled={digitando || concluido}
              onClick={() => {
                setTexto(TRANSCRICAO_DE_EXEMPLO);
                setViaAudio(true);
              }}
            >
              <MicOff className="size-4" aria-hidden /> Usar áudio de exemplo
            </Button>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-white/70">
            {temMicrofone
              ? "O botão do microfone usa o reconhecimento de voz do seu navegador. Se preferir, cole aqui a transcrição de um áudio."
              : "Neste navegador o microfone não está disponível: cole a transcrição do áudio no campo (no WhatsApp de verdade, o áudio é transcrito automaticamente)."}
          </p>
        </div>

        <p className="rounded-2xl bg-dourado/20 p-4 text-sm leading-relaxed text-marinho">
          <strong>Simulação:</strong> este WhatsApp é uma demonstração dentro do site, sem ligação com a conta
          oficial do WhatsApp. O passeio criado fica salvo neste navegador e aparece na página do guia.
          Os valores de média regional usam números de demonstração.
        </p>
      </aside>
    </div>
  );
}
