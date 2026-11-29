"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ElementType,
  type ReactNode,
} from "react";
import { Check, ImagePlus, Lock, Pencil, RotateCcw, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  reduzirImagem,
  restaurarOriginal,
  salvarEdicoes,
  useEdicoesDoGuia,
  type EdicoesDoGuia,
} from "@/lib/edicoes-do-guia";
import { cn } from "@/lib/utils";

/*
  MODO EDIÇÃO FÁCIL
  O guia toca em qualquer texto ou foto da própria página e troca na hora, sem formulário.
  Como ligar (simulação de "login"): abrir a página com ?editar=1 no final do endereço.
  No sistema real, só o dono da página (logado) enxerga e usa este modo.
*/

type ContextoDaEdicao = {
  ativo: boolean;
  handle: string;
  edicoes: EdicoesDoGuia;
  /** Altera as edições e mostra o aviso de "salvo". */
  atualizar: (alterar: (anterior: EdicoesDoGuia) => EdicoesDoGuia) => void;
  anunciar: (texto: string, tipo?: "ok" | "erro") => void;
};

const Contexto = createContext<ContextoDaEdicao | null>(null);

export function useEdicaoFacil(): ContextoDaEdicao {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error("useEdicaoFacil precisa estar dentro de <EdicaoFacilProvider>.");
  return contexto;
}

/** Lê "?editar=1" do endereço (no servidor sempre falso, para a página nascer igual para todos). */
function assinarEndereco(aoMudar: () => void) {
  window.addEventListener("popstate", aoMudar);
  return () => window.removeEventListener("popstate", aoMudar);
}

type Aviso = { texto: string; tipo: "ok" | "erro" };

export function EdicaoFacilProvider({ handle, children }: { handle: string; children: ReactNode }) {
  const edicoes = useEdicoesDoGuia(handle);
  const ativo = useSyncExternalStore(
    assinarEndereco,
    () => new URLSearchParams(window.location.search).get("editar") === "1",
    () => false,
  );
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  const anunciar = useCallback((texto: string, tipo: "ok" | "erro" = "ok") => {
    setAviso({ texto, tipo });
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAviso(null), 3500);
  }, []);

  const atualizar = useCallback(
    (alterar: (anterior: EdicoesDoGuia) => EdicoesDoGuia) => {
      const resultado = salvarEdicoes(handle, alterar);
      if (resultado.ok) anunciar("✅ Salvo! Sua página já está atualizada.");
      else anunciar(resultado.erro, "erro");
    },
    [handle, anunciar],
  );

  const valor = useMemo<ContextoDaEdicao>(
    () => ({ ativo, handle, edicoes, atualizar, anunciar }),
    [ativo, handle, edicoes, atualizar, anunciar],
  );

  return (
    <Contexto.Provider value={valor}>
      {children}
      {ativo && <BarraEdicaoFacil aviso={aviso} />}
    </Contexto.Provider>
  );
}

/* ---------------- Barra fixa de controle ---------------- */

function BarraEdicaoFacil({ aviso }: { aviso: Aviso | null }) {
  const { handle } = useEdicaoFacil();

  function restaurar() {
    if (window.confirm("Voltar a página para o texto e as fotos originais? As suas mudanças serão apagadas.")) {
      restaurarOriginal(handle);
    }
  }

  return (
    <div
      role="region"
      aria-label="Modo Edição Fácil"
      className="fixed inset-x-0 bottom-0 z-50 border-t-4 border-coral bg-marinho text-white shadow-2xl"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="flex items-center gap-2 text-sm font-extrabold">
            <Pencil className="size-4 text-dourado" aria-hidden />
            Modo Edição Fácil ligado
          </p>
          <p
            className={cn(
              "text-xs",
              aviso?.tipo === "erro" ? "font-bold text-coral-claro" : "text-white/80",
            )}
            aria-live="polite"
          >
            {aviso
              ? aviso.texto
              : "Toque em qualquer texto com contorno pontilhado ou em “Trocar foto” para mudar. Simulação: as mudanças ficam salvas só neste aparelho."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="contorno" size="pequeno" onClick={restaurar}>
            <RotateCcw aria-hidden />
            Restaurar original
          </Button>
          <Button asChild variant="acao" size="pequeno">
            <a href={`/@${handle}`}>
              <Check aria-hidden />
              Terminei, ver como o turista vê
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Texto editável ---------------- */

type PropriedadesDoCampo = {
  valor: string;
  /** Chamado com o texto novo (já sem espaços sobrando). */
  aoSalvar: (novoTexto: string) => void;
  /** Nome do campo para leitores de tela e dicas (ex.: "sua apresentação"). */
  rotulo: string;
  multilinha?: boolean;
  className?: string;
  /** Etiqueta HTML usada para mostrar o texto (ex.: "h1", "p"). */
  como?: ElementType;
};

export function CampoEditavel({
  valor,
  aoSalvar,
  rotulo,
  multilinha = false,
  className,
  como,
}: PropriedadesDoCampo) {
  const { ativo } = useEdicaoFacil();
  const [editando, setEditando] = useState(false);
  const [rascunho, setRascunho] = useState(valor);
  const Etiqueta: ElementType = como ?? "span";

  if (!ativo) return <Etiqueta className={className}>{valor}</Etiqueta>;

  function comecar() {
    setRascunho(valor);
    setEditando(true);
  }

  function salvar() {
    const limpo = rascunho.trim();
    setEditando(false);
    if (limpo && limpo !== valor) aoSalvar(limpo);
  }

  if (editando) {
    const classesDoCampo =
      "w-full rounded-xl border-2 border-coral bg-white p-3 text-base font-normal text-marinho shadow-inner focus:outline-none focus:ring-2 focus:ring-coral/40";
    return (
      <span className="block w-full">
        {multilinha ? (
          <textarea
            autoFocus
            rows={4}
            value={rascunho}
            aria-label={`Editar ${rotulo}`}
            onChange={(evento) => setRascunho(evento.target.value)}
            onKeyDown={(evento) => {
              if (evento.key === "Escape") setEditando(false);
              if (evento.key === "Enter" && (evento.ctrlKey || evento.metaKey)) salvar();
            }}
            className={classesDoCampo}
          />
        ) : (
          <input
            autoFocus
            type="text"
            value={rascunho}
            aria-label={`Editar ${rotulo}`}
            onChange={(evento) => setRascunho(evento.target.value)}
            onKeyDown={(evento) => {
              if (evento.key === "Escape") setEditando(false);
              if (evento.key === "Enter") salvar();
            }}
            className={classesDoCampo}
          />
        )}
        <span className="mt-2 flex gap-2">
          <Button type="button" size="pequeno" variant="acao" onClick={salvar}>
            <Check aria-hidden />
            Salvar
          </Button>
          <Button type="button" size="pequeno" variant="contorno" onClick={() => setEditando(false)}>
            <X aria-hidden />
            Cancelar
          </Button>
        </span>
      </span>
    );
  }

  return (
    <Etiqueta
      className={cn(
        className,
        "cursor-pointer rounded-lg outline-dashed outline-2 outline-offset-4 outline-coral/70 transition-colors hover:bg-coral-claro/60",
      )}
      role="button"
      tabIndex={0}
      title={`Toque para editar ${rotulo}`}
      aria-label={`Editar ${rotulo}: ${valor}`}
      onClick={comecar}
      onKeyDown={(evento: React.KeyboardEvent) => {
        if (evento.key === "Enter" || evento.key === " ") {
          evento.preventDefault();
          comecar();
        }
      }}
    >
      {valor}
      <Pencil className="ml-1.5 inline size-4 align-text-top text-coral" aria-hidden />
    </Etiqueta>
  );
}

/* ---------------- Troca de foto ---------------- */

export function BotaoTrocarFoto({
  aoEscolher,
  rotulo = "Trocar foto",
  className,
}: {
  /** Recebe a foto já reduzida (texto base64). */
  aoEscolher: (fotoReduzida: string) => void;
  rotulo?: string;
  className?: string;
}) {
  const { ativo, anunciar } = useEdicaoFacil();
  const [processando, setProcessando] = useState(false);

  if (!ativo) return null;

  async function aoSelecionar(evento: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    evento.target.value = "";
    if (!arquivo) return;
    setProcessando(true);
    try {
      aoEscolher(await reduzirImagem(arquivo));
    } catch (erro) {
      anunciar(erro instanceof Error ? erro.message : "Não consegui usar essa foto.", "erro");
    } finally {
      setProcessando(false);
    }
  }

  return (
    <label
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 rounded-xl bg-coral px-3 py-2 text-xs font-bold text-white shadow-lg transition-colors hover:bg-coral-escuro focus-within:ring-2 focus-within:ring-coral focus-within:ring-offset-2",
        processando && "pointer-events-none opacity-60",
        className,
      )}
    >
      <ImagePlus className="size-4" aria-hidden />
      {processando ? "Preparando a foto..." : rotulo}
      <input type="file" accept="image/*" className="sr-only" onChange={aoSelecionar} />
    </label>
  );
}

/** Aviso fixo mostrado só no Modo Edição: o que NÃO pode ser editado. */
export function AvisoDadosOficiais() {
  const { ativo } = useEdicaoFacil();
  if (!ativo) return null;
  return (
    <p className="mt-4 flex gap-2 rounded-xl bg-fundo p-3 text-xs leading-relaxed text-marinho-suave ring-1 ring-borda">
      <Lock className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
      Cidade, tipo de cadastro, número e validade do Cadastur vêm do Ministério do Turismo e não
      podem ser editados. Os preços mudam pela conversa com a secretária no WhatsApp.
    </p>
  );
}
