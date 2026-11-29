/**
 * Tipos e rótulos do questionário do Planejador Inteligente (5 passos).
 * Fase 1: dados locais; futuras fases podem persistir no Supabase.
 */

export type ModoQuestionarioPlanejador = "descoberta" | "passagem";

export type PerfilGrupoPlanejador = "casal" | "familia" | "amigos" | "solo";

export type PrioridadeFechamentoPlanejador = "preco" | "mare";

export type RespostasQuestionarioPlanejador = {
  slugCidade: string;
  entrada: Date | null;
  saida: Date | null;
  /** Quando o turista não fixou check-in, indica mês alvo (0–11). */
  mesFlexivel: number | null;
  perfil: PerfilGrupoPlanejador | null;
  pessoas: number;
  interesses: string[];
  mobilidade: string | null;
  prioridade: PrioridadeFechamentoPlanejador | null;
};

export const TOTAL_PASSOS_QUESTIONARIO_PLANEJADOR = 5;

export const INTERESSES_PLANEJADOR: {
  id: string;
  titulo: string;
  descricao: string;
}[] = [
  {
    id: "praia",
    titulo: "Praias e piscinas naturais",
    descricao: "Mar, recifes e dias sincronizados com a maré baixa.",
  },
  {
    id: "aventura",
    titulo: "Aventura e 4x4",
    descricao: "Dunas, trilhas motorizadas e ritmo mais intenso.",
  },
  {
    id: "natureza",
    titulo: "Cachoeiras e ecoturismo",
    descricao: "Nascentes, grutas e parques com foco em natureza.",
  },
  {
    id: "cultural",
    titulo: "História e cultura",
    descricao: "Centros históricos, museus e city tours guiados.",
  },
  {
    id: "gastronomia",
    titulo: "Gastronomia",
    descricao: "Restaurantes locais e roteiros com paradas gastronômicas.",
  },
  {
    id: "fotos",
    titulo: "Fotos e mirantes",
    descricao: "Pontos panorâmicos e horários com luz favorável.",
  },
];

export const MOBILIDADE_PLANEJADOR: {
  id: string;
  titulo: string;
  descricao: string;
}[] = [
  {
    id: "leve",
    titulo: "Ritmo leve",
    descricao: "Pouca caminhada, mais tempo no veículo ou no hotel.",
  },
  {
    id: "padrao",
    titulo: "Padrão",
    descricao: "Mix de caminhadas curtas e deslocamentos de carro.",
  },
  {
    id: "motorizado",
    titulo: "Buggy, 4x4 ou van",
    descricao: "Prefere passeios motorizados e menos impacto nos pés.",
  },
  {
    id: "nautico",
    titulo: "Barco e mar",
    descricao: "Catamarã, lancha ou travessias — maré passa a ser crítica.",
  },
  {
    id: "acessivel",
    titulo: "Acessibilidade",
    descricao: "Rampa, cadeira ou criança pequena — horários mais flexíveis.",
  },
];

export const PERFIS_GRUPO_PLANEJADOR: {
  id: PerfilGrupoPlanejador;
  rotulo: string;
  dica: string;
  pessoasPadrao: number;
}[] = [
  { id: "casal", rotulo: "Casal", dica: "Viagem a dois", pessoasPadrao: 2 },
  { id: "familia", rotulo: "Família", dica: "Com crianças ou parentes", pessoasPadrao: 4 },
  { id: "amigos", rotulo: "Amigos", dica: "Grupo animado", pessoasPadrao: 4 },
  { id: "solo", rotulo: "Solo", dica: "Viagem individual", pessoasPadrao: 1 },
];

export function criarRespostasVazias(slugPadrao: string): RespostasQuestionarioPlanejador {
  return {
    slugCidade: slugPadrao,
    entrada: null,
    saida: null,
    mesFlexivel: null,
    perfil: null,
    pessoas: 2,
    interesses: [],
    mobilidade: null,
    prioridade: null,
  };
}

/** Converte respostas em chips legíveis para a trilha de construção. */
export function chipsDaTrilhaQuestionario(respostas: RespostasQuestionarioPlanejador, nomeCidade: string): {
  id: string;
  rotulo: string;
  removivel: boolean;
}[] {
  const lista: { id: string; rotulo: string; removivel: boolean }[] = [];
  if (nomeCidade) lista.push({ id: "destino", rotulo: nomeCidade, removivel: true });
  if (respostas.entrada) {
    const f = (d: Date) =>
      `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
    const texto = respostas.saida ? `${f(respostas.entrada)} → ${f(respostas.saida)}` : `Check-in ${f(respostas.entrada)}`;
    lista.push({ id: "datas", rotulo: texto, removivel: true });
  } else if (respostas.mesFlexivel !== null) {
    const nomes = [
      "Janeiro",
      "Fevereiro",
      "Março",
      "Abril",
      "Maio",
      "Junho",
      "Julho",
      "Agosto",
      "Setembro",
      "Outubro",
      "Novembro",
      "Dezembro",
    ];
    lista.push({ id: "mes-flex", rotulo: `Flexível: ${nomes[respostas.mesFlexivel]}`, removivel: true });
  }
  if (respostas.perfil) {
    const rotulo = PERFIS_GRUPO_PLANEJADOR.find((p) => p.id === respostas.perfil)?.rotulo ?? respostas.perfil;
    lista.push({ id: "perfil", rotulo: `${rotulo} · ${respostas.pessoas} pessoa(s)`, removivel: true });
  }
  if (respostas.interesses.length > 0) {
    lista.push({
      id: "interesses",
      rotulo: `${respostas.interesses.length} interesse(s) escolhido(s)`,
      removivel: true,
    });
  }
  if (respostas.mobilidade) {
    const mob = MOBILIDADE_PLANEJADOR.find((m) => m.id === respostas.mobilidade);
    if (mob) lista.push({ id: "mobilidade", rotulo: mob.titulo, removivel: true });
  }
  if (respostas.prioridade) {
    lista.push({
      id: "prioridade",
      rotulo: respostas.prioridade === "mare" ? "Prioridade: maré ideal" : "Prioridade: melhor preço",
      removivel: true,
    });
  }
  return lista;
}