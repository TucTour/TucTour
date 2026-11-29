/*
  Transforma as respostas do questionário em um endereço (link) e vice-versa.
  Assim o roteiro pode ser aberto de novo, compartilhado no WhatsApp e continua
  igual quando o cônjuge abre o link.
*/

import { filtrarIdsPasseiosDoPolo } from "@/lib/compositor-passeios-util";
import { buscarGuiaPorHandle } from "@/lib/guias-demo";
import { buscarPoloPorId } from "@/lib/polos";
import { converterTextoEmData } from "@/lib/datas";
import type {
  EntradaDoRoteiro,
  FormatoDoPasseio,
  PerfilDoGrupo,
} from "@/lib/motor-roteiro";

export type RespostasDoQuestionario = {
  poloId: string;
  entrada: Date;
  saida: Date;
  perfil: PerfilDoGrupo;
  pessoas: number;
  nomeContratante: string;
  nomeAcompanhante: string;
  experienciaIds: string[];
  formato: FormatoDoPasseio;
  hotel: string;
  voo: string;
  /** Handle do guia dono do Link da Bio (sem @). Só junto com canal=bio na URL. */
  guiaHandle: string | null;
  /** Passeios escolhidos no compositor (ids demo do polo). */
  passeioIds: string[];
};

/** Ex.: 2027-01-05 */
export function formatarDataIso(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

export function montarEnderecoDoRoteiro(respostas: RespostasDoQuestionario): string {
  const parametros = new URLSearchParams();
  parametros.set("destino", respostas.poloId);
  parametros.set("entrada", formatarDataIso(respostas.entrada));
  parametros.set("saida", formatarDataIso(respostas.saida));
  parametros.set("perfil", respostas.perfil);
  parametros.set("pessoas", String(respostas.pessoas));
  if (respostas.nomeContratante.trim()) parametros.set("nome", respostas.nomeContratante.trim());
  if (respostas.nomeAcompanhante.trim()) parametros.set("conjuge", respostas.nomeAcompanhante.trim());
  if (respostas.experienciaIds.length > 0) parametros.set("exp", respostas.experienciaIds.join(","));
  parametros.set("formato", respostas.formato);
  if (respostas.hotel.trim()) parametros.set("hotel", respostas.hotel.trim());
  if (respostas.voo.trim()) parametros.set("voo", respostas.voo.trim());
  if (respostas.guiaHandle) {
    parametros.set("guia", respostas.guiaHandle);
    parametros.set("canal", "bio");
  }
  if (respostas.passeioIds.length > 0) parametros.set("passeios", respostas.passeioIds.join(","));
  return `/roteiro?${parametros.toString()}`;
}

/** Atualiza só a lista de passeios mantendo o restante da URL do roteiro. */
export function montarEnderecoDoRoteiroComPatch(
  textoParametros: string,
  patch: { passeioIds: string[] },
): string {
  const parametros = new URLSearchParams(textoParametros);
  if (patch.passeioIds.length > 0) {
    parametros.set("passeios", patch.passeioIds.join(","));
  } else {
    parametros.delete("passeios");
  }
  return `/roteiro?${parametros.toString()}`;
}

function dataValida(texto: string | null): Date | null {
  if (!texto || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return null;
  const data = converterTextoEmData(texto);
  return Number.isNaN(data.getTime()) ? null : data;
}

/** Lê o endereço e devolve os dados do roteiro, ou null se algo estiver faltando. */
export function lerEnderecoDoRoteiro(
  parametros: { get: (nome: string) => string | null },
): EntradaDoRoteiro | null {
  const polo = buscarPoloPorId(parametros.get("destino"));
  const entrada = dataValida(parametros.get("entrada"));
  const saida = dataValida(parametros.get("saida"));
  if (!polo || !entrada || !saida || saida.getTime() < entrada.getTime()) return null;

  const perfilBruto = parametros.get("perfil");
  const perfil: PerfilDoGrupo =
    perfilBruto === "familia" || perfilBruto === "amigos" ? perfilBruto : "casal";

  const pessoasBrutas = Number(parametros.get("pessoas"));
  const pessoas = Number.isFinite(pessoasBrutas) ? Math.min(20, Math.max(1, Math.round(pessoasBrutas))) : 2;

  const formato: FormatoDoPasseio = parametros.get("formato") === "privativo" ? "privativo" : "mix";

  const experienciasValidas = new Set(polo.experiencias.map((exp) => exp.id));
  const experienciaIds = (parametros.get("exp") ?? "")
    .split(",")
    .filter((id) => experienciasValidas.has(id));

  const guiaHandle = parametros.get("guia");
  const canalBio = parametros.get("canal") === "bio";
  const guiaEncontrado = guiaHandle ? buscarGuiaPorHandle(guiaHandle) : null;
  const anfitriao =
    canalBio && guiaEncontrado && guiaEncontrado.poloId === polo.id ? guiaEncontrado : null;

  const passeioIdsBrutos = (parametros.get("passeios") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  const passeioIdsPreferidos = filtrarIdsPasseiosDoPolo(polo.id, passeioIdsBrutos);

  return {
    polo,
    entrada,
    saida,
    perfil,
    pessoas,
    nomeContratante: (parametros.get("nome") ?? "").slice(0, 40),
    nomeAcompanhante: (parametros.get("conjuge") ?? "").slice(0, 40),
    experienciaIds,
    formato,
    hotel: (parametros.get("hotel") ?? "").slice(0, 80),
    voo: (parametros.get("voo") ?? "").slice(0, 80),
    anfitriao: anfitriao && anfitriao.poloId === polo.id ? anfitriao : null,
    passeioIdsPreferidos: passeioIdsPreferidos.length > 0 ? passeioIdsPreferidos : undefined,
  };
}
