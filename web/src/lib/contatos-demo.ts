/*
  DADOS OPERACIONAIS DE DEMONSTRAÇÃO (FICTÍCIOS)

  Telefone, placa do veículo e Score de Confiabilidade de Agenda de cada guia, além dos
  guias substitutos usados pelo Motor de Substituição das 06:30 (SPEC.md, Seção 3.2).
  Tudo aqui é INVENTADO apenas para a demonstração. Quando o Supabase estiver ligado,
  estes dados virão das tabelas `guias_cadastur` e `esquadrao_parceiros_confianca`.
*/

import type { Guia } from "@/lib/guias-demo";

export type PerfilOperacional = {
  whatsapp: string;
  /** Descrição do veículo, sem texto entre parênteses. */
  veiculoModelo: string;
  placa: string;
  /** Score de Confiabilidade de Agenda, de 0 a 100. */
  score: number;
};

export type OrigemDoSubstituto = "backup-do-titular" | "top5-confiabilidade";

export type Substituto = PerfilOperacional & {
  id: string;
  nomeFantasia: string;
  origem: OrigemDoSubstituto;
  /** Posição na fila de ofertas dentro da própria origem (1, 2, 3... ). */
  ordem: number;
};

const DDD_POR_ESTADO: Record<string, string> = { PB: "83", RS: "54", MG: "31" };

/** Número estável a partir de um texto (para os dados fictícios não mudarem a cada visita). */
function resumirTexto(texto: string): number {
  let resultado = 7;
  for (const letra of texto) resultado = (resultado * 31 + letra.charCodeAt(0)) % 1_000_003;
  return resultado;
}

const LETRAS = "ABCDEFGHJKLMNPRSTUVXZ";

function gerarWhatsappFicticio(semente: string, uf: string): string {
  const ddd = DDD_POR_ESTADO[uf] ?? "83";
  const final = String(resumirTexto(semente) % 10000).padStart(4, "0");
  // "90000" no início deixa claro que o número não existe.
  return `(${ddd}) 90000-${final}`;
}

function gerarPlacaFicticia(semente: string): string {
  const numero = resumirTexto(`placa-${semente}`);
  const letras = [0, 1, 2].map((i) => LETRAS[(numero >> (i * 3)) % LETRAS.length]).join("");
  const meio = numero % 10;
  const quinta = LETRAS[(numero >> 5) % LETRAS.length];
  const fim = String(numero % 100).padStart(2, "0");
  return `${letras}${meio}${quinta}${fim}`;
}

function limparModelo(texto: string | undefined, macroTipoTurismo?: string): string {
  if (!texto) {
    if (macroTipoTurismo?.includes("Náutico")) return "Catamarã / embarcação";
    return "Veículo do guia";
  }
  return texto.replace(/\s*\(.*?\)\s*/g, " ").trim() || "Veículo do guia";
}

/** Telefone, veículo, placa e score do guia titular (dados fictícios e estáveis). */
export function perfilOperacionalDoGuia(guia: Guia): PerfilOperacional {
  return {
    whatsapp: gerarWhatsappFicticio(guia.id, guia.uf),
    veiculoModelo: limparModelo(guia.veiculo, guia.macroTipoTurismo),
    placa: gerarPlacaFicticia(guia.id),
    score: 90 + (resumirTexto(guia.id) % 9),
  };
}

/* ---------------- Substitutos ---------------- */

type ModeloDeSubstituto = { id: string; nome: string; veiculo: string; score: number };

/** 3 parceiros de backup da mesma categoria, "escolhidos pelo guia titular" (tipo BACKUP_MESMA_CATEGORIA_0630). */
const BACKUPS_POR_CATEGORIA: Record<string, ModeloDeSubstituto[]> = {
  "Buggy, 4x4 & Receptivo Motorizado": [
    { id: "bk-buggy-1", nome: "Nando do Buggy", veiculo: "Buggy vermelho", score: 94 },
    { id: "bk-buggy-2", nome: "Jota Litoral", veiculo: "Buggy azul", score: 92 },
    { id: "bk-buggy-3", nome: "Dedé Aventura", veiculo: "Buggy branco", score: 90 },
  ],
  "Sol, Praia & Turismo Náutico": [
    { id: "bk-nautico-1", nome: "Comandante Léo", veiculo: "Lancha coberta", score: 95 },
    { id: "bk-nautico-2", nome: "Mari Náutica", veiculo: "Catamarã pequeno", score: 93 },
    { id: "bk-nautico-3", nome: "Tonho do Barco", veiculo: "Barco de passeio", score: 90 },
  ],
  "Cultural, Histórico & City Tour": [
    { id: "bk-cultural-1", nome: "Sônia Roteiros", veiculo: "Van executiva", score: 96 },
    { id: "bk-cultural-2", nome: "Cláudio City Tour", veiculo: "Sedã executivo", score: 93 },
    { id: "bk-cultural-3", nome: "Bia Cultural", veiculo: "Minivan cinza", score: 91 },
  ],
  "Ecoturismo, Trilhas & Aventura": [
    { id: "bk-eco-1", nome: "Rui Trilhas", veiculo: "Caminhonete 4x4", score: 95 },
    { id: "bk-eco-2", nome: "Teca Aventura", veiculo: "Jipe 4x4", score: 92 },
    { id: "bk-eco-3", nome: "Gabi Ecotur", veiculo: "SUV 4x4", score: 90 },
  ],
};

const BACKUPS_GENERICOS: ModeloDeSubstituto[] = [
  { id: "bk-geral-1", nome: "Parceiro de Backup 1", veiculo: "Veículo de passeio", score: 92 },
  { id: "bk-geral-2", nome: "Parceiro de Backup 2", veiculo: "Veículo de passeio", score: 91 },
  { id: "bk-geral-3", nome: "Parceiro de Backup 3", veiculo: "Veículo de passeio", score: 90 },
];

/** Top 5 do Score de Confiabilidade de Agenda de cada cidade (segunda fila de ofertas). */
const TOP5_POR_POLO: Record<string, ModeloDeSubstituto[]> = {
  "joao-pessoa": [
    { id: "top-jp-1", nome: "Ítalo Receptivo", veiculo: "Van executiva", score: 99 },
    { id: "top-jp-2", nome: "Socorro Passeios", veiculo: "SUV prata", score: 98 },
    { id: "top-jp-3", nome: "Vanderlei Tur", veiculo: "Buggy amarelo", score: 97 },
    { id: "top-jp-4", nome: "Aline Litoral", veiculo: "Minivan branca", score: 96 },
    { id: "top-jp-5", nome: "Josué Guia", veiculo: "Sedã executivo", score: 95 },
  ],
  "serra-gaucha": [
    { id: "top-sg-1", nome: "Gustavo Serra", veiculo: "Van executiva", score: 99 },
    { id: "top-sg-2", nome: "Ingrid Vales", veiculo: "SUV preta", score: 98 },
    { id: "top-sg-3", nome: "Rafael Uva", veiculo: "Minivan branca", score: 97 },
    { id: "top-sg-4", nome: "Beatriz Colonial", veiculo: "Van prata", score: 96 },
    { id: "top-sg-5", nome: "Henrique Tur", veiculo: "Sedã executivo", score: 95 },
  ],
  "minas-gerais": [
    { id: "top-mg-1", nome: "Marcos Histórico", veiculo: "Van executiva", score: 99 },
    { id: "top-mg-2", nome: "Luciana Minas", veiculo: "SUV cinza", score: 98 },
    { id: "top-mg-3", nome: "Wagner Serras", veiculo: "Jipe 4x4", score: 97 },
    { id: "top-mg-4", nome: "Patrícia Queijo", veiculo: "Minivan branca", score: 96 },
    { id: "top-mg-5", nome: "Jair Trilhas", veiculo: "Caminhonete", score: 95 },
  ],
};

function converterModelo(
  modelo: ModeloDeSubstituto,
  guiaTitular: Guia,
  origem: OrigemDoSubstituto,
  ordem: number,
): Substituto {
  return {
    id: modelo.id,
    nomeFantasia: modelo.nome,
    origem,
    ordem,
    score: modelo.score,
    veiculoModelo: modelo.veiculo,
    whatsapp: gerarWhatsappFicticio(modelo.id, guiaTitular.uf),
    placa: gerarPlacaFicticia(modelo.id),
  };
}

/**
 * Fila de ofertas do Motor de Substituição das 06:30 (SPEC.md, Seção 3.2):
 * primeiro os 3 Parceiros de Confiança de Backup do guia titular; depois o Top 5 do Score de
 * Confiabilidade de Agenda da cidade.
 */
export function listarFilaDeSubstitutos(guiaTitular: Guia): Substituto[] {
  const backups = (BACKUPS_POR_CATEGORIA[guiaTitular.macroTipoTurismo] ?? BACKUPS_GENERICOS).map((modelo, indice) =>
    converterModelo(modelo, guiaTitular, "backup-do-titular", indice + 1),
  );
  const top5 = (TOP5_POR_POLO[guiaTitular.poloId] ?? TOP5_POR_POLO["joao-pessoa"]).map((modelo, indice) =>
    converterModelo(modelo, guiaTitular, "top5-confiabilidade", indice + 1),
  );
  return [...backups, ...top5];
}
