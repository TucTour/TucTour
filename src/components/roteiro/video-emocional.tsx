"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";

import { cn } from "@/lib/utils";

/*
  PLAYER DO VÍDEO EMOCIONAL PRÉ-FECHAMENTO (SPEC.md, Seção 3.3 - item 3)
  - 38 segundos (dentro da faixa de 35 a 40 segundos do SPEC)
  - Música solar, nome do casal, cenas de cada dia do roteiro
  - Tudo é montado na hora no navegador com as fotos do roteiro do turista.

  OBSERVAÇÃO: esta é a PRÉVIA ANIMADA. O arquivo de vídeo final (MP4 para enviar pelo
  WhatsApp, com locução e música profissional) será gerado em uma etapa futura.
*/

export type CenaDoVideo = {
  id: string;
  foto: string;
  rotulo: string;
  titulo: string;
  legenda: string;
};

type Propriedades = {
  nomesDoCasal: string;
  destino: string;
  cenas: CenaDoVideo[];
  /** Textos opcionais (o Vídeo D-15 reaproveita este mesmo player com outras frases). */
  rotuloDaAbertura?: string;
  legendaDaAbertura?: string;
  legendaDoEncerramento?: string;
};

const DURACAO_TOTAL = 38;
const DURACAO_ABERTURA = 4;
const DURACAO_ENCERRAMENTO = 4;

/** Música alegre e simples, gerada pelo próprio navegador (sem arquivo de áudio). */
function useMusicaSolar(ativa: boolean) {
  const contextoRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!ativa) return;
    const ConstrutorDeAudio =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!ConstrutorDeAudio) return;

    const contexto = contextoRef.current ?? new ConstrutorDeAudio();
    contextoRef.current = contexto;
    void contexto.resume();

    const volumeGeral = contexto.createGain();
    volumeGeral.gain.value = 0.1;
    volumeGeral.connect(contexto.destination);

    // Escala pentatônica (soa sempre bem) e acordes de base: Dó, Lá menor, Fá, Sol.
    const notas = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const melodia = [0, 2, 4, 2, 3, 1, 2, 0, 4, 5, 4, 2, 3, 2, 1, 0];
    const baixos = [130.81, 110.0, 87.31, 98.0];

    const tocarNota = (
      frequencia: number,
      duracao: number,
      tipo: OscillatorType,
      intensidade: number,
    ) => {
      const agora = contexto.currentTime;
      const oscilador = contexto.createOscillator();
      const envelope = contexto.createGain();
      oscilador.type = tipo;
      oscilador.frequency.value = frequencia;
      envelope.gain.setValueAtTime(0.0001, agora);
      envelope.gain.exponentialRampToValueAtTime(intensidade, agora + 0.02);
      envelope.gain.exponentialRampToValueAtTime(0.0001, agora + duracao);
      oscilador.connect(envelope);
      envelope.connect(volumeGeral);
      oscilador.start(agora);
      oscilador.stop(agora + duracao + 0.05);
    };

    let passo = 0;
    const temporizador = window.setInterval(() => {
      tocarNota(notas[melodia[passo % melodia.length]], 0.45, "triangle", 0.9);
      if (passo % 4 === 0) {
        tocarNota(baixos[(passo / 4) % baixos.length], 1.0, "sine", 0.8);
      }
      passo += 1;
    }, 280);

    return () => {
      window.clearInterval(temporizador);
      volumeGeral.disconnect();
    };
  }, [ativa]);

  // Ao sair da tela, fecha o áudio.
  useEffect(() => {
    return () => {
      void contextoRef.current?.close();
      contextoRef.current = null;
    };
  }, []);
}

function formatarTempo(segundos: number): string {
  const inteiro = Math.max(0, Math.floor(segundos));
  return `${Math.floor(inteiro / 60)}:${String(inteiro % 60).padStart(2, "0")}`;
}

export function VideoEmocional({
  nomesDoCasal,
  destino,
  cenas,
  rotuloDaAbertura = "O nosso roteiro",
  legendaDaAbertura,
  legendaDoEncerramento,
}: Propriedades) {
  const [tempo, setTempo] = useState(0);
  const [tocando, setTocando] = useState(false);
  const [mudo, setMudo] = useState(false);

  useMusicaSolar(tocando && !mudo);

  // Relógio do vídeo: avança 0,1 segundo por vez enquanto está tocando.
  useEffect(() => {
    if (!tocando) return;
    const temporizador = window.setInterval(() => {
      setTempo((atual) => {
        const proximo = atual + 0.1;
        if (proximo >= DURACAO_TOTAL) {
          setTocando(false);
          return DURACAO_TOTAL;
        }
        return proximo;
      });
    }, 100);
    return () => window.clearInterval(temporizador);
  }, [tocando]);

  // Linha do tempo: abertura + um bloco por dia + encerramento.
  const duracaoPorDia = (DURACAO_TOTAL - DURACAO_ABERTURA - DURACAO_ENCERRAMENTO) / Math.max(1, cenas.length);
  const inicioDoEncerramento = DURACAO_TOTAL - DURACAO_ENCERRAMENTO;

  let cenaAtual: number; // -1 = abertura, cenas.length = encerramento
  let progressoDaCena: number;
  if (tempo < DURACAO_ABERTURA) {
    cenaAtual = -1;
    progressoDaCena = tempo / DURACAO_ABERTURA;
  } else if (tempo >= inicioDoEncerramento) {
    cenaAtual = cenas.length;
    progressoDaCena = (tempo - inicioDoEncerramento) / DURACAO_ENCERRAMENTO;
  } else {
    const tempoNosDias = tempo - DURACAO_ABERTURA;
    cenaAtual = Math.min(cenas.length - 1, Math.floor(tempoNosDias / duracaoPorDia));
    progressoDaCena = (tempoNosDias - cenaAtual * duracaoPorDia) / duracaoPorDia;
  }

  const fotoDaAbertura = cenas[0]?.foto;
  const fotoDoEncerramento = cenas[cenas.length - 1]?.foto ?? fotoDaAbertura;
  const cena = cenaAtual >= 0 && cenaAtual < cenas.length ? cenas[cenaAtual] : null;

  /** Cada foto aparece quando é a cena atual. Índice -1 usa a foto da abertura. */
  function fotoVisivel(indice: number): boolean {
    return cenaAtual === indice;
  }

  const efeito = (indice: number) => {
    if (!fotoVisivel(indice)) return { transform: "scale(1)" };
    // Efeito de câmera lenta: aproxima e desliza um pouquinho.
    const escala = 1 + 0.12 * progressoDaCena;
    const deslocamento = (indice % 2 === 0 ? -1 : 1) * 2 * progressoDaCena;
    return { transform: `scale(${escala}) translateX(${deslocamento}%)` };
  };

  function alternarReproducao() {
    if (tempo >= DURACAO_TOTAL) setTempo(0);
    setTocando((atual) => !atual);
  }

  function reiniciar() {
    setTempo(0);
    setTocando(true);
  }

  const emAbertura = cenaAtual === -1;
  const emEncerramento = cenaAtual === cenas.length;

  return (
    <div className="overflow-hidden rounded-3xl bg-marinho shadow-xl ring-1 ring-black/10">
      <div className="relative aspect-video select-none overflow-hidden bg-marinho">
        {/* Fotos de fundo */}
        {fotoDaAbertura && (
          <Image
            src={fotoDaAbertura}
            alt=""
            fill
            sizes="(min-width: 1024px) 640px, 100vw"
            className={cn(
              "object-cover transition-opacity duration-700",
              emAbertura ? "opacity-100" : "opacity-0",
            )}
            style={efeito(-1)}
            priority
          />
        )}
        {cenas.map((item, indice) => (
          <Image
            key={item.id}
            src={item.foto}
            alt=""
            fill
            sizes="(min-width: 1024px) 640px, 100vw"
            className={cn(
              "object-cover transition-opacity duration-700",
              fotoVisivel(indice) ? "opacity-100" : "opacity-0",
            )}
            style={efeito(indice)}
          />
        ))}
        {fotoDoEncerramento && (
          <Image
            src={fotoDoEncerramento}
            alt=""
            fill
            sizes="(min-width: 1024px) 640px, 100vw"
            className={cn(
              "object-cover transition-opacity duration-700",
              emEncerramento ? "opacity-100" : "opacity-0",
            )}
            style={efeito(cenas.length)}
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-marinho/90 via-marinho/25 to-marinho/30" />

        {/* Textos do vídeo */}
        <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7" aria-live="off">
          {emAbertura && (
            <div key="abertura">
              <p className="inline-block rounded-full bg-marinho/80 px-3 py-1 text-xs font-bold uppercase tracking-widest text-menta">
                {rotuloDaAbertura}
              </p>
              <p className="mt-1 text-3xl font-extrabold leading-tight sm:text-5xl">
                {nomesDoCasal}
              </p>
              <p className="mt-1 text-lg font-semibold text-white/90">{legendaDaAbertura ?? `rumo a ${destino}`}</p>
            </div>
          )}
          {cena && (
            <div key={cena.id}>
              <p className="inline-block rounded-full bg-marinho/80 px-3 py-1 text-xs font-bold uppercase tracking-widest text-menta">
                {cena.rotulo}
              </p>
              <p className="mt-1 text-2xl font-extrabold leading-tight sm:text-4xl">{cena.titulo}</p>
              <p className="mt-1 text-base font-semibold text-white/90">{cena.legenda}</p>
            </div>
          )}
          {emEncerramento && (
            <div key="encerramento">
              <p className="text-3xl font-extrabold leading-tight sm:text-5xl">Bora viajar! 🌴</p>
              <p className="mt-1 text-lg font-semibold text-white/90">
                {legendaDoEncerramento ?? `${destino} está esperando por vocês`}
              </p>
            </div>
          )}
        </div>

        {/* Botão de play grande quando está parado */}
        {!tocando && (
          <button
            type="button"
            onClick={alternarReproducao}
            aria-label={tempo >= DURACAO_TOTAL ? "Assistir de novo" : "Assistir ao vídeo"}
            className="absolute inset-0 flex cursor-pointer items-center justify-center bg-marinho/20 transition-colors hover:bg-marinho/10"
          >
            <span className="flex size-20 items-center justify-center rounded-full bg-white/95 text-marinho shadow-2xl">
              {tempo >= DURACAO_TOTAL ? (
                <RotateCcw className="size-9" aria-hidden />
              ) : (
                <Play className="ml-1 size-9" aria-hidden />
              )}
            </span>
          </button>
        )}
      </div>

      {/* Controles */}
      <div className="flex items-center gap-3 bg-marinho px-4 py-3 text-white">
        <button
          type="button"
          onClick={alternarReproducao}
          aria-label={tocando ? "Pausar vídeo" : "Reproduzir vídeo"}
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white/25"
        >
          {tocando ? <Pause className="size-4" aria-hidden /> : <Play className="ml-0.5 size-4" aria-hidden />}
        </button>

        <input
          type="range"
          min={0}
          max={DURACAO_TOTAL}
          step={0.1}
          value={tempo}
          onChange={(evento) => setTempo(Number(evento.target.value))}
          aria-label="Posição do vídeo"
          className="h-1.5 flex-1 cursor-pointer accent-menta"
        />

        <span className="w-20 shrink-0 text-right text-xs font-semibold tabular-nums text-white/80">
          {formatarTempo(tempo)} / {formatarTempo(DURACAO_TOTAL)}
        </span>

        <button
          type="button"
          onClick={reiniciar}
          aria-label="Reiniciar vídeo"
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white/25"
        >
          <RotateCcw className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => setMudo((atual) => !atual)}
          aria-label={mudo ? "Ligar a música" : "Desligar a música"}
          aria-pressed={mudo}
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white/25"
        >
          {mudo ? <VolumeX className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />}
        </button>
      </div>
    </div>
  );
}
