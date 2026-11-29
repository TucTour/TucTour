"use client";

/*
  EDIÇÕES DO GUIA (MODO EDIÇÃO FÁCIL + ONBOARDING PING-PONG)

  Tudo o que o guia muda na própria página (textos, fotos, novos passeios criados na
  conversa de WhatsApp) fica guardado AQUI, no navegador (localStorage), separado dos
  dados oficiais do Cadastur. Isso é uma SIMULAÇÃO: quando o Supabase estiver ligado e o
  guia tiver login, estas mesmas edições passam a ser gravadas nas tabelas
  `guias_cadastur` e `passeios_guia` (SPEC.md, Seção 2).

  Regra de segurança: dados oficiais do Cadastur (número, validade, cidade, tipo de
  cadastro) NUNCA são editáveis aqui.
*/

import { useMemo, useSyncExternalStore } from "react";

import type { Guia, MidiaDaGaleria, Passeio } from "@/lib/guias-demo";

export type EdicaoDePasseio = {
  titulo?: string;
  resumo?: string;
  paradas?: string[];
  /** Foto principal do passeio (imagem reduzida, em texto base64). */
  foto?: string;
};

export type EdicoesDoGuia = {
  nomeFantasia?: string;
  apresentacao?: string;
  veiculo?: string;
  /** Edições por passeio (vale para passeios originais e para os criados no WhatsApp). */
  passeios?: Record<string, EdicaoDePasseio>;
  /** Edições das fotos/vídeos ORIGINAIS da galeria. Chave "o0", "o1"... */
  midias?: Record<string, { legenda?: string; url?: string }>;
  /** Fotos adicionadas pelo guia (cada uma com chave própria "x..."). */
  midiasExtras?: MidiaDaGaleria[];
  /** Passeios novos criados na conversa de Onboarding Ping-Pong. */
  passeiosCriados?: Passeio[];
  /** Modo Dono: datas (AAAA-MM-DD) que o guia travou com um toque. */
  diasBloqueados?: string[];
  /** Modo Dono: vagas vendidas na areia. Chave do passeio -> data (AAAA-MM-DD) -> quantidade. */
  vagasVendidasNaAreia?: Record<string, Record<string, number>>;
  /** Modo Dono: aceita nano-viajantes com a tarifa collab (-30% por 3 Stories). Sem valor = ligado (padrão do SPEC.md). */
  aceitaNanoViajantes?: boolean;
  /** Fotos da capa do perfil (ordem de exibição). URLs do site ou base64. Vazio = usa a galeria. */
  fotosCapa?: string[];
  /** Foto de rosto do guia na capa (URL do site ou base64). */
  fotoPerfil?: string;
};

export type ResultadoDoSalvamento = { ok: true } | { ok: false; erro: string };

const PREFIXO = "bora-viajar:edicoes:";
const EDICOES_VAZIAS: EdicoesDoGuia = Object.freeze({});
const ouvintes = new Set<() => void>();

function chaveDoGuia(handle: string): string {
  return `${PREFIXO}${handle}`;
}

function avisarOuvintes() {
  ouvintes.forEach((ouvinte) => ouvinte());
}

function assinar(aoMudar: () => void) {
  ouvintes.add(aoMudar);
  const aoMudarEmOutraAba = (evento: StorageEvent) => {
    if (evento.key === null || evento.key.startsWith(PREFIXO)) aoMudar();
  };
  window.addEventListener("storage", aoMudarEmOutraAba);
  return () => {
    ouvintes.delete(aoMudar);
    window.removeEventListener("storage", aoMudarEmOutraAba);
  };
}

function lerTextoSalvo(handle: string): string {
  try {
    return window.localStorage.getItem(chaveDoGuia(handle)) ?? "";
  } catch {
    return "";
  }
}

function interpretar(texto: string): EdicoesDoGuia {
  if (!texto) return EDICOES_VAZIAS;
  try {
    const lido = JSON.parse(texto) as EdicoesDoGuia;
    return lido && typeof lido === "object" ? lido : EDICOES_VAZIAS;
  } catch {
    return EDICOES_VAZIAS;
  }
}

/** Lê as edições salvas do guia (atualiza a tela sozinha quando algo muda). */
export function useEdicoesDoGuia(handle: string | null): EdicoesDoGuia {
  const texto = useSyncExternalStore(
    assinar,
    () => (handle ? lerTextoSalvo(handle) : ""),
    () => "",
  );
  return useMemo(() => interpretar(texto), [texto]);
}

/** Lê as edições uma única vez (uso em eventos, nunca durante a renderização). */
export function lerEdicoesAgora(handle: string): EdicoesDoGuia {
  return interpretar(lerTextoSalvo(handle));
}

/** Salva uma alteração. Recebe uma função que devolve a nova versão das edições. */
export function salvarEdicoes(
  handle: string,
  alterar: (anterior: EdicoesDoGuia) => EdicoesDoGuia,
): ResultadoDoSalvamento {
  try {
    const anterior = lerEdicoesAgora(handle);
    const novo = alterar(anterior);
    window.localStorage.setItem(chaveDoGuia(handle), JSON.stringify(novo));
    avisarOuvintes();
    return { ok: true };
  } catch {
    return {
      ok: false,
      erro: "Não consegui salvar (talvez as fotos estejam pesadas demais). Tente uma foto menor.",
    };
  }
}

/** Apaga todas as edições do guia e volta à página original. */
export function restaurarOriginal(handle: string) {
  try {
    window.localStorage.removeItem(chaveDoGuia(handle));
  } catch {
    // sem acesso ao armazenamento: nada a restaurar
  }
  avisarOuvintes();
}

/* ---------------- Como as edições se juntam aos dados do guia ---------------- */

export function aplicarEdicoesAoGuia(guia: Guia, edicoes: EdicoesDoGuia): Guia {
  const originais = guia.galeria.map((midia, indice) => {
    const chave = `o${indice}`;
    const alteracao = edicoes.midias?.[chave];
    return {
      ...midia,
      chave,
      extra: false,
      legenda: alteracao?.legenda?.trim() || midia.legenda,
      // Só fotos podem ser trocadas; o vídeo original permanece.
      url: midia.tipo === "foto" ? (alteracao?.url ?? midia.url) : midia.url,
    } satisfies MidiaDaGaleria;
  });
  const extras = (edicoes.midiasExtras ?? []).map((midia) => ({ ...midia, extra: true }));

  return {
    ...guia,
    nomeFantasia: edicoes.nomeFantasia?.trim() || guia.nomeFantasia,
    apresentacao: edicoes.apresentacao?.trim() || guia.apresentacao,
    veiculo: edicoes.veiculo?.trim() || guia.veiculo,
    galeria: [...originais, ...extras],
  };
}

export function aplicarEdicoesAosPasseios(passeios: Passeio[], edicoes: EdicoesDoGuia): Passeio[] {
  return [...passeios, ...(edicoes.passeiosCriados ?? [])].map((passeio) => {
    const alteracao = edicoes.passeios?.[passeio.id];
    if (!alteracao) return passeio;
    return {
      ...passeio,
      titulo: alteracao.titulo?.trim() || passeio.titulo,
      resumo: alteracao.resumo?.trim() || passeio.resumo,
      paradas: alteracao.paradas && alteracao.paradas.length > 0 ? alteracao.paradas : passeio.paradas,
      fotos: alteracao.foto ? [alteracao.foto, ...passeio.fotos.slice(1)] : passeio.fotos,
    };
  });
}

/* ---------------- Fotos ---------------- */

/**
 * Reduz uma foto escolhida pelo guia (no máximo 1280 px de lado, JPEG) e devolve o texto base64.
 * Isso mantém a página leve e cabe no armazenamento do navegador.
 */
export async function reduzirImagem(arquivo: File, ladoMaximo = 1280, qualidade = 0.82): Promise<string> {
  if (!arquivo.type.startsWith("image/")) {
    throw new Error("Esse arquivo não é uma foto. Escolha uma imagem (JPG ou PNG).");
  }
  const endereco = URL.createObjectURL(arquivo);
  try {
    const imagem = new window.Image();
    await new Promise<void>((resolver, rejeitar) => {
      imagem.onload = () => resolver();
      imagem.onerror = () => rejeitar(new Error("Não consegui abrir essa foto. Tente outra."));
      imagem.src = endereco;
    });
    const escala = Math.min(1, ladoMaximo / Math.max(imagem.naturalWidth, imagem.naturalHeight));
    const largura = Math.max(1, Math.round(imagem.naturalWidth * escala));
    const altura = Math.max(1, Math.round(imagem.naturalHeight * escala));
    const tela = document.createElement("canvas");
    tela.width = largura;
    tela.height = altura;
    const contexto = tela.getContext("2d");
    if (!contexto) throw new Error("Seu navegador não conseguiu preparar a foto.");
    contexto.drawImage(imagem, 0, 0, largura, altura);
    return tela.toDataURL("image/jpeg", qualidade);
  } finally {
    URL.revokeObjectURL(endereco);
  }
}

/** Identificador curto para fotos e passeios criados pelo guia. */
export function gerarIdCurto(prefixo: string): string {
  return `${prefixo}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
