/*
  MOTOR DE ROTEIRO MULTI-GUIA (SPEC.md, Seções 3.1 e 3.3)

  O que ele faz, em ordem:
  1. Decide quantos dias de passeio cabem (de 1 a 5, o ideal é de 4 a 5).
  2. Escolhe os passeios conforme as experiências que o turista marcou.
     - No Link da Bio, o Guia Anfitrião fica com TODOS os dias em que tem o modal
       desejado (Regra 2, Monopólio do Anfitrião).
     - Os modais que ele não tem vão para os Parceiros de Confiança dele (Regra 3).
  3. Organiza a ordem dos dias com a GANGORRA FISIOLÓGICA (Opção 3B):
     nunca dois passeios de esforço alto (acima de 75) em dias seguidos quando há
     passeio mais leve no pacote.
  4. Encaixa os passeios de piscinas naturais nos dias de MARÉ BAIXA (0,0 m a 0,3 m).
  5. Calcula o preço de cada dia pela temporada e pelas regras da Seção 3.1.
  6. Gera os selos de PROVA DE CARINHO TANGÍVEL.
*/

import type { Polo } from "@/lib/polos";
import {
  buscarGuiaPorId,
  certificadoVigenteNaData,
  listarPasseiosDoPolo,
  type Guia,
  type Passeio,
} from "@/lib/guias-demo";
import { contarNoites, converterTextoEmData } from "@/lib/datas";
import {
  formatarAlturaDaMare,
  formatarMinutosComoHorario,
  maresBaixasDoDia,
  melhorMareDeManha,
  mareEhBoaParaPiscinas,
  type MareBaixa,
} from "@/lib/mares";
import {
  calcularDivisaoDiaJoaoPessoa,
  classificarDegrauTarifario,
  rotuloDegrauTarifario,
  type MetadadosEngenhariaTarifariaJp,
} from "@/lib/engenharia-tarifaria-jp";
import { filtrarIdsPasseiosDoPolo } from "@/lib/compositor-passeios-util";
import { enriquecerPasseiosJoaoPessoaComSeed } from "@/lib/passeios-joao-pessoa-catalogo";
import { calcularDivisaoDoDia, arredondarCentavos, type DivisaoFinanceira } from "@/lib/precos";
import { descobrirTemporada, type Temporada } from "@/lib/temporadas";

export type PerfilDoGrupo = "casal" | "familia" | "amigos";
export type FormatoDoPasseio = "privativo" | "mix";

export type EntradaDoRoteiro = {
  polo: Polo;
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
  /** Guia dono do Link da Bio (null = veio pelo portal principal). */
  anfitriao: Guia | null;
  /**
   * Permite incluir e ajustar passeios que o guia criou ou editou (Onboarding Ping-Pong e Modo Edição Fácil).
   * Recebe o catálogo do polo e devolve o catálogo final que o roteiro vai usar.
   */
  ajustarPasseios?: (catalogo: Passeio[]) => Passeio[];
  /** Ordem escolhida pelo turista no compositor (até 5 ids de passeio do polo). */
  passeioIdsPreferidos?: string[];
};

export type DiaDoRoteiro = {
  numero: number;
  data: Date;
  passeio: Passeio;
  guia: Guia;
  ehDoAnfitriao: boolean;
  ehParceiroDoAnfitriao: boolean;
  temporada: Temporada;
  horarioDeSaida: string;
  /** Maré baixa escolhida para este dia (só nos passeios que dependem de maré). */
  mare: (MareBaixa & { ehIdeal: boolean }) | null;
  /** Quantos veículos (privativo) ou pessoas (compartilhado) entram na conta. */
  multiplicador: number;
  descricaoDoPreco: string;
  divisao: DivisaoFinanceira;
  agendaPausadaPorCertificado: boolean;
  avisoDeModalidade: string | null;
};

export type SeloDeCarinho = {
  id: string;
  tipo: "gangorra" | "mare" | "por-do-sol";
  emoji: string;
  texto: string;
  diaNumero: number;
};

export type RoteiroGerado = {
  dias: DiaDoRoteiro[];
  selos: SeloDeCarinho[];
  avisos: string[];
  totalDeDiasDaViagem: number;
  diasLivres: number;
  totais: {
    valorLiquidoGuias: number;
    taxaPlataforma: number;
    comissaoAnfitriao: number;
    totalPagoTurista: number;
  };
  /** Preenchido em João Pessoa/PB com degrau avulso, combo ou Passaporte VIP (SPEC §3.7). */
  engenhariaTarifariaJp?: MetadadosEngenhariaTarifariaJp;
};

/* ---------- Nomes naturais dos passeios (para os selos de carinho) ---------- */

type Apelido = {
  nome: string;
  artigo: "o" | "a" | "os" | "as" | "";
  lugar?: string;
  /** Lugar já com artigo, para frases como "colocamos a Praia do Jacaré...". */
  lugarComArtigo?: string;
};

const APELIDOS: Record<string, Apelido> = {
  "jp-buggy-sul": { nome: "Buggy", artigo: "o" },
  "jp-praia-bela": { nome: "Praia Bela", artigo: "a", lugar: "Praia Bela" },
  "jp-catamara-seixas": { nome: "Catamarã do Seixas", artigo: "o", lugar: "Piscinas do Seixas" },
  "jp-buggy-norte": { nome: "Buggy", artigo: "o" },
  "jp-areia-vermelha": { nome: "Areia Vermelha", artigo: "", lugar: "Areia Vermelha" },
  "jp-catama-jacare": {
    nome: "Catamarã",
    artigo: "o",
    lugar: "Praia do Jacaré",
    lugarComArtigo: "a Praia do Jacaré",
  },
  "jp-city-tour": { nome: "City Tour", artigo: "o" },
  "jp-gastronomia": { nome: "Rota Gastronômica", artigo: "a" },
  "rs-gramado-canela": { nome: "Gramado e Canela", artigo: "" },
  "rs-vinicolas": { nome: "Vinícolas", artigo: "as" },
  "rs-canions": { nome: "Cânions", artigo: "os" },
  "rs-trem": { nome: "Maria Fumaça", artigo: "a" },
  "rs-chocolate": { nome: "Chocolate e Cultura Colonial", artigo: "" },
  "rs-fondue": { nome: "Fondue", artigo: "o" },
  "mg-ouro-preto": { nome: "Ouro Preto", artigo: "" },
  "mg-tiradentes": { nome: "Tiradentes", artigo: "" },
  "mg-capitolio": { nome: "Capitólio", artigo: "" },
  "mg-canastra": { nome: "Serra da Canastra", artigo: "a" },
  "mg-trem": { nome: "Maria Fumaça", artigo: "a" },
  "mg-queijos": { nome: "Rota dos Queijos", artigo: "a" },
};

function apelidoDo(passeio: Passeio): Apelido {
  return APELIDOS[passeio.id] ?? { nome: passeio.titulo.split(" - ")[0], artigo: "" };
}

/** Junta preposição e artigo: ("de","o") -> "do", ("em","a") -> "na". */
function contrair(preposicao: "de" | "em", artigo: Apelido["artigo"], nome: string): string {
  const tabela = {
    de: { o: "do", a: "da", os: "dos", as: "das", "": "de" },
    em: { o: "no", a: "na", os: "nos", as: "nas", "": "em" },
  } as const;
  return `${tabela[preposicao][artigo]} ${nome}`;
}

const NOMES_DOS_DIAS = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
];

function nomeDoDiaDaSemana(data: Date): string {
  return NOMES_DOS_DIAS[data.getDay()];
}

/** Ex.: "na quinta-feira" ou "no sábado". */
function emDiaDaSemana(data: Date): string {
  const indice = data.getDay();
  const nome = NOMES_DOS_DIAS[indice];
  return indice === 0 || indice === 6 ? `no ${nome}` : `na ${nome}`;
}

function somarDias(data: Date, dias: number): Date {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate() + dias);
}

const LIMITE_DE_ESFORCO_ALTO = 75;
const LIMITE_DE_ESFORCO_LEVE = 40;
const MAXIMO_DE_DIAS_DE_PASSEIO = 5;
const IDEAL_MINIMO_DE_DIAS = 4;

/* ---------- Passo 1 e 2: quais passeios entram no roteiro ---------- */

function completarPasseiosAteMeta(
  recortados: Passeio[],
  quantidadeDeDias: number,
  catalogo: Passeio[],
  entrada: EntradaDoRoteiro,
  anfitriaoId: string | null,
): Passeio[] {
  const resultado = [...recortados];
  while (resultado.length < quantidadeDeDias) {
    const restantes = catalogo.filter((passeio) => !resultado.some((item) => item.id === passeio.id));
    if (restantes.length === 0) break;

    const quantosAltos = resultado.filter((p) => p.nivelEsforco > LIMITE_DE_ESFORCO_ALTO).length;
    const temLeve = resultado.some((p) => p.nivelEsforco <= LIMITE_DE_ESFORCO_LEVE);
    const precisaDeLeve = quantosAltos >= 2 && !temLeve;

    const pontuar = (passeio: Passeio): number => {
      let pontos = 0;
      if (precisaDeLeve) pontos -= passeio.nivelEsforco;
      else pontos -= passeio.nivelEsforco * 0.2;
      if (entrada.formato === "privativo" && passeio.modalidade === "compartilhado") pontos -= 40;
      if (anfitriaoId && passeio.guiaId === anfitriaoId) pontos += 15;
      return pontos;
    };
    restantes.sort((a, b) => pontuar(b) - pontuar(a));
    resultado.push(restantes[0]);
  }
  return resultado;
}

function escolherPasseios(entrada: EntradaDoRoteiro, quantidadeDeDias: number): Passeio[] {
  const catalogoOriginal = listarPasseiosDoPolo(entrada.polo.id);
  const catalogoBase = entrada.ajustarPasseios ? entrada.ajustarPasseios(catalogoOriginal) : catalogoOriginal;
  const catalogo =
    entrada.polo.id === "joao-pessoa" ? enriquecerPasseiosJoaoPessoaComSeed(catalogoBase) : catalogoBase;

  const preferidos = filtrarIdsPasseiosDoPolo(entrada.polo.id, entrada.passeioIdsPreferidos ?? []);
  if (preferidos.length > 0) {
    const escolhidos = preferidos
      .map((id) => catalogo.find((passeio) => passeio.id === id))
      .filter((passeio): passeio is Passeio => Boolean(passeio))
      .slice(0, quantidadeDeDias);
    if (escolhidos.length > 0) {
      // Compositor: só os passeios que o turista marcou — sem completar com sugestão automática.
      return escolhidos;
    }
  }

  const anfitriaoId = entrada.anfitriao?.id ?? null;
  const escolhidos: Passeio[] = [];

  const jaEscolhido = (passeio: Passeio) => escolhidos.some((item) => item.id === passeio.id);

  // 1) Um passeio para cada experiência marcada (o do anfitrião tem prioridade).
  for (const experienciaId of entrada.experienciaIds) {
    const candidatos = catalogo.filter(
      (passeio) => passeio.experienciaIds.includes(experienciaId) && !jaEscolhido(passeio),
    );
    if (candidatos.length === 0) continue;
    // Se o turista marcou a experiência e um passeio já escolhido a cobre, não repete.
    const jaCobre = escolhidos.some((passeio) => passeio.experienciaIds.includes(experienciaId));
    if (jaCobre) continue;
    const doAnfitriao = candidatos.find((passeio) => passeio.guiaId === anfitriaoId);
    escolhidos.push(doAnfitriao ?? candidatos[0]);
  }

  // 2) Monopólio do Anfitrião: ele ocupa os dias extras com o modal que o turista pediu.
  if (anfitriaoId) {
    const doAnfitriaoComModalPedido = catalogo.filter(
      (passeio) =>
        passeio.guiaId === anfitriaoId &&
        !jaEscolhido(passeio) &&
        passeio.experienciaIds.some((id) => entrada.experienciaIds.includes(id)),
    );
    for (const passeio of doAnfitriaoComModalPedido) {
      if (escolhidos.length >= quantidadeDeDias) break;
      escolhidos.push(passeio);
    }
  }

  // 3) Se há passeios demais, mantém os primeiros (na ordem em que o turista marcou).
  const recortados = escolhidos.slice(0, quantidadeDeDias);

  return completarPasseiosAteMeta(recortados, quantidadeDeDias, catalogo, entrada, anfitriaoId);
}

/* ---------- Passo 3 e 4: a ordem dos dias (Gangorra + Maré) ---------- */

function gerarPermutacoes<T>(lista: T[]): T[][] {
  if (lista.length <= 1) return [lista];
  const resultado: T[][] = [];
  lista.forEach((item, indice) => {
    const resto = [...lista.slice(0, indice), ...lista.slice(indice + 1)];
    for (const parte of gerarPermutacoes(resto)) resultado.push([item, ...parte]);
  });
  return resultado;
}

function pontuarOrdem(ordem: Passeio[], primeiroDia: Date): number {
  const temLeve = ordem.some((passeio) => passeio.nivelEsforco <= LIMITE_DE_ESFORCO_LEVE);
  let pontos = 0;

  ordem.forEach((passeio, indice) => {
    const dataDoDia = somarDias(primeiroDia, indice);
    const diaDaSemana = dataDoDia.getDay();

    // Gangorra Fisiológica: esforço alto não pode vir colado em outro esforço alto.
    const proximo = ordem[indice + 1];
    if (proximo) {
      const doisAltos =
        passeio.nivelEsforco > LIMITE_DE_ESFORCO_ALTO && proximo.nivelEsforco > LIMITE_DE_ESFORCO_ALTO;
      if (doisAltos) pontos -= temLeve ? 1000 : 50;
      if (passeio.nivelEsforco > 60 && proximo.nivelEsforco > 60) pontos -= 100;
    }

    // Dia da chegada: evita começar a viagem com o passeio mais cansativo.
    if (indice === 0 && passeio.nivelEsforco > LIMITE_DE_ESFORCO_ALTO) pontos -= 60;

    // Maré baixa: piscinas naturais só nos dias de maré ideal, de preferência mais tarde.
    if (passeio.dependeMareBaixa) {
      const mare = melhorMareDeManha(dataDoDia);
      if (mare && mareEhBoaParaPiscinas(mare)) {
        pontos += 300;
        pontos += (0.5 - mare.alturaEmMetros) * 100;
        // Prefere maré perto do fim da manhã (por volta das 11h): dá para dormir um pouco mais.
        pontos += 40 - (Math.abs(mare.minutoDoDia - 11 * 60) / 60) * 15;
      } else {
        pontos -= 500;
      }
    }

    // Pôr do sol tranquilo: de segunda a quinta, longe da lotação de fim de semana.
    if (passeio.ehPorDoSol) {
      if (diaDaSemana >= 1 && diaDaSemana <= 4) pontos += 120;
      else if (diaDaSemana === 5) pontos += 20;
      else pontos -= 120;
    }
  });

  return pontos;
}

function ordenarDias(passeios: Passeio[], primeiroDia: Date): Passeio[] {
  let melhor = passeios;
  let melhorPontuacao = -Infinity;
  for (const ordem of gerarPermutacoes(passeios)) {
    const pontos = pontuarOrdem(ordem, primeiroDia);
    if (pontos > melhorPontuacao) {
      melhorPontuacao = pontos;
      melhor = ordem;
    }
  }
  return melhor;
}

/* ---------- Montagem final ---------- */

export function gerarRoteiro(entrada: EntradaDoRoteiro): RoteiroGerado {
  const avisos: string[] = [];
  const totalDeDiasDaViagem = Math.max(1, contarNoites(entrada.entrada, entrada.saida) + 1);
  const passeiosEscolhidosNoCompositor = filtrarIdsPasseiosDoPolo(
    entrada.polo.id,
    entrada.passeioIdsPreferidos ?? [],
  );
  const quantidadeDeDias =
    passeiosEscolhidosNoCompositor.length > 0
      ? Math.min(
          MAXIMO_DE_DIAS_DE_PASSEIO,
          passeiosEscolhidosNoCompositor.length,
          totalDeDiasDaViagem,
        )
      : Math.min(MAXIMO_DE_DIAS_DE_PASSEIO, totalDeDiasDaViagem);
  const diasLivres = totalDeDiasDaViagem - quantidadeDeDias;

  if (
    passeiosEscolhidosNoCompositor.length > totalDeDiasDaViagem &&
    passeiosEscolhidosNoCompositor.length > quantidadeDeDias
  ) {
    avisos.push(
      `Você escolheu ${passeiosEscolhidosNoCompositor.length} passeios, mas a viagem tem ${totalDeDiasDaViagem} ${totalDeDiasDaViagem === 1 ? "dia" : "dias"}. Incluímos ${quantidadeDeDias} no cronograma — amplie as datas de check-in e check-out para caber o restante.`,
    );
  }

  if (totalDeDiasDaViagem < IDEAL_MINIMO_DE_DIAS) {
    avisos.push(
      `Sua viagem tem ${totalDeDiasDaViagem} ${totalDeDiasDaViagem === 1 ? "dia" : "dias"}. O Roteiro Multi-Guia fica mais completo com 4 a 5 dias de passeio, que tal ampliar as datas?`,
    );
  }
  if (diasLivres > 0) {
    avisos.push(
      `Montamos ${quantidadeDeDias} dias de passeio. Os outros ${diasLivres} ${diasLivres === 1 ? "dia fica livre" : "dias ficam livres"} para vocês descansarem ou aproveitarem a cidade.`,
    );
  }

  const inicioDaOperacao = converterTextoEmData(entrada.polo.inicioDaOperacao);
  if (entrada.entrada.getTime() < inicioDaOperacao.getTime()) {
    avisos.push(
      `Os passeios em ${entrada.polo.nome} começam a operar em ${entrada.polo.textoInicioDaOperacao}. Este roteiro é uma prévia e avisamos você quando as reservas abrirem.`,
    );
  }

  const passeiosEscolhidos = escolherPasseios(entrada, quantidadeDeDias);
  const passeiosOrdenados = ordenarDias(passeiosEscolhidos, entrada.entrada);
  const viaLinkDaBio = Boolean(entrada.anfitriao);
  const usaTarifaSeedJp = entrada.polo.id === "joao-pessoa";
  const degrauTarifario = classificarDegrauTarifario(passeiosOrdenados.length);

  const dias: DiaDoRoteiro[] = passeiosOrdenados.map((passeio, indice) => {
    const data = somarDias(entrada.entrada, indice);
    const guia = buscarGuiaPorId(passeio.guiaId) as Guia;
    const ehDoAnfitriao = viaLinkDaBio && guia.id === entrada.anfitriao?.id;
    const temporada = descobrirTemporada(data, entrada.polo.uf);

    // Horário de saída e maré
    let horarioDeSaida = passeio.horarioSaida;
    let mare: DiaDoRoteiro["mare"] = null;
    if (passeio.dependeMareBaixa) {
      const ideal = melhorMareDeManha(data);
      if (ideal && mareEhBoaParaPiscinas(ideal)) {
        mare = { ...ideal, ehIdeal: true };
      } else {
        const todas = [...maresBaixasDoDia(data)].sort((a, b) => a.alturaEmMetros - b.alturaEmMetros);
        if (todas[0]) mare = { ...todas[0], ehIdeal: false };
      }
      if (mare) {
        horarioDeSaida = formatarMinutosComoHorario(Math.max(0, mare.minutoDoDia - 60));
        if (!mare.ehIdeal) {
          avisos.push(
            `Nos dias da sua viagem não há uma maré baixa ideal (até 0,3 m) de dia para as piscinas naturais. Escolhemos a menor maré disponível (${formatarAlturaDaMare(mare.alturaEmMetros)}). Veja mais datas para ter o melhor banho.`,
          );
        }
      }
    }

    // Quantidade e preço
    const valorLiquidoUnitario = passeio.valoresLiquidos[temporada];
    let multiplicador: number;
    let descricaoDoPreco: string;
    let avisoDeModalidade: string | null = null;

    if (passeio.modalidade === "privativo") {
      multiplicador = Math.max(1, Math.ceil(entrada.pessoas / passeio.capacidade));
      descricaoDoPreco =
        multiplicador === 1
          ? `Privativo para até ${passeio.capacidade} pessoas`
          : `Privativo: ${multiplicador} veículos de até ${passeio.capacidade} pessoas`;
    } else {
      multiplicador = entrada.pessoas;
      descricaoDoPreco = `Compartilhado: ${entrada.pessoas} ${entrada.pessoas === 1 ? "pessoa" : "pessoas"}`;
      if (entrada.formato === "privativo") {
        avisoDeModalidade =
          "Neste passeio os lugares são compartilhados, é o único formato disponível para esta experiência.";
      }
      if (entrada.pessoas > passeio.capacidade) {
        avisoDeModalidade = `Este passeio tem ${passeio.capacidade} vagas por dia. Para ${entrada.pessoas} pessoas, falaremos com o guia antes de confirmar.`;
      }
    }

    let divisao: DivisaoFinanceira = calcularDivisaoDoDia(arredondarCentavos(valorLiquidoUnitario * multiplicador), {
      viaLinkDaBio,
      diaDoAnfitriao: ehDoAnfitriao,
    });
    if (usaTarifaSeedJp) {
      const divisaoJp = calcularDivisaoDiaJoaoPessoa({
        passeioId: passeio.id,
        degrau: degrauTarifario,
        viaLinkDaBio,
        ehDoAnfitriao,
        temporada,
        multiplicador,
      });
      if (divisaoJp) {
        divisao = divisaoJp;
        descricaoDoPreco = `${descricaoDoPreco} · ${rotuloDegrauTarifario(degrauTarifario)} (catálogo JP)`;
      }
    }

    const agendaPausadaPorCertificado = !certificadoVigenteNaData(guia, data);
    if (agendaPausadaPorCertificado) {
      avisos.push(
        `A agenda de ${guia.nomeFantasia} está pausada em ${data.toLocaleDateString("pt-BR")} porque o certificado Cadastur vence antes (trava legal da Lei 8.623/93). Vamos sugerir outro guia verificado.`,
      );
    }

    return {
      numero: indice + 1,
      data,
      passeio,
      guia,
      ehDoAnfitriao,
      ehParceiroDoAnfitriao: viaLinkDaBio && !ehDoAnfitriao,
      temporada,
      horarioDeSaida,
      mare,
      multiplicador,
      descricaoDoPreco,
      divisao,
      agendaPausadaPorCertificado,
      avisoDeModalidade,
    };
  });

  const selos = gerarSelosDeCarinho(dias, entrada.perfil);

  const totais = dias.reduce(
    (soma, dia) => ({
      valorLiquidoGuias: arredondarCentavos(soma.valorLiquidoGuias + dia.divisao.valorLiquidoGuia),
      taxaPlataforma: arredondarCentavos(soma.taxaPlataforma + dia.divisao.taxaPlataforma),
      comissaoAnfitriao: arredondarCentavos(soma.comissaoAnfitriao + dia.divisao.comissaoAnfitriao),
      totalPagoTurista: arredondarCentavos(soma.totalPagoTurista + dia.divisao.totalPagoTurista),
    }),
    { valorLiquidoGuias: 0, taxaPlataforma: 0, comissaoAnfitriao: 0, totalPagoTurista: 0 },
  );

  const engenhariaTarifariaJp: MetadadosEngenhariaTarifariaJp | undefined = usaTarifaSeedJp
    ? { degrau: degrauTarifario, rotuloDegrau: rotuloDegrauTarifario(degrauTarifario), usaSeed: true }
    : undefined;

  if (usaTarifaSeedJp && degrauTarifario < 3) {
    avisos.push(
      degrauTarifario === 2
        ? `Você está na ${rotuloDegrauTarifario(2)}: preços de combo do catálogo oficial de João Pessoa. Com 4 dias ou mais, o Passaporte VIP isenta os adicionais de quinta e fim de semana.`
        : `Passeio avulso: preços do catálogo oficial (tarifa solta). Fechando 4 dias no mesmo roteiro, o Passaporte VIP reduz o total.`,
    );
  }

  return {
    dias,
    selos,
    avisos: Array.from(new Set(avisos)),
    totalDeDiasDaViagem,
    diasLivres,
    totais,
    engenhariaTarifariaJp,
  };
}

/* ---------- Selos de Prova de Carinho Tangível ---------- */

function gerarSelosDeCarinho(dias: DiaDoRoteiro[], perfil: PerfilDoGrupo): SeloDeCarinho[] {
  const selos: SeloDeCarinho[] = [];

  // 💛 Gangorra Fisiológica: depois de um dia de muita energia, vem um dia mais leve.
  for (let i = 1; i < dias.length && selos.filter((s) => s.tipo === "gangorra").length < 2; i++) {
    const anterior = dias[i - 1];
    const atual = dias[i];
    if (
      anterior.passeio.nivelEsforco > LIMITE_DE_ESFORCO_ALTO &&
      atual.passeio.nivelEsforco <= 50
    ) {
      const apelidoAnterior = apelidoDo(anterior.passeio);
      const apelidoAtual = apelidoDo(atual.passeio);
      selos.push({
        id: `gangorra-${atual.numero}`,
        tipo: "gangorra",
        emoji: "💛",
        diaNumero: atual.numero,
        texto: `Cuidamos do descanso de vocês: depois da adrenalina ${contrair("de", apelidoAnterior.artigo, apelidoAnterior.nome)} ${emDiaDaSemana(anterior.data)}, deixamos ${nomeComArtigoDoDia(atual.data)} mais leve ${contrair("em", apelidoAtual.artigo, apelidoAtual.nome)}.`,
      });
    }
  }

  // 😴 Maré baixa perfeita: manhã sem despertador.
  for (const dia of dias) {
    if (dia.passeio.dependeMareBaixa && dia.mare?.ehIdeal) {
      const lugar = apelidoDo(dia.passeio).lugar ?? apelidoDo(dia.passeio).nome;
      const horario = formatarMinutosComoHorario(dia.mare.minutoDoDia);
      const altura = formatarAlturaDaMare(dia.mare.alturaEmMetros);
      const minuto = dia.mare.minutoDoDia;
      let texto: string;
      const diaEscolhido = nomeComArtigoDoDia(dia.data);
      if (minuto >= 9 * 60 + 30 && minuto < 12 * 60) {
        texto = `Manhã sem despertador: escolhemos ${diaEscolhido} para ${lugar} porque a maré baixa perfeita (${altura}) acontece às ${horario}, assim vocês dormem até mais tarde.`;
      } else if (minuto >= 12 * 60) {
        texto = `Manhã sem pressa: escolhemos ${diaEscolhido} para ${lugar} porque a maré baixa perfeita (${altura}) acontece às ${horario}, assim vocês tomam café com calma antes de sair.`;
      } else {
        texto = `Maré baixa perfeita: escolhemos ${diaEscolhido} para ${lugar} porque a maré chega a ${altura} às ${horario}, o melhor momento para nadar nas piscinas naturais.`;
      }
      selos.push({
        id: `mare-${dia.numero}`,
        tipo: "mare",
        emoji: "😴",
        diaNumero: dia.numero,
        texto,
      });
    }
  }

  // 🌅 Pôr do sol tranquilo: de segunda a quinta, longe da lotação.
  for (const dia of dias) {
    const diaDaSemana = dia.data.getDay();
    if (dia.passeio.ehPorDoSol && diaDaSemana >= 1 && diaDaSemana <= 4) {
      const apelido = apelidoDo(dia.passeio);
      const lugar = apelido.lugarComArtigo ?? apelido.lugar ?? apelido.nome;
      selos.push({
        id: `por-do-sol-${dia.numero}`,
        tipo: "por-do-sol",
        emoji: "🌅",
        diaNumero: dia.numero,
        texto:
          perfil === "casal"
            ? `Pôr do sol tranquilo: colocamos ${lugar} ${emDiaDaSemana(dia.data)} para vocês curtirem a música a dois longe da lotação de fim de semana.`
            : `Pôr do sol tranquilo: colocamos ${lugar} ${emDiaDaSemana(dia.data)} para vocês curtirem com calma, longe da lotação de fim de semana.`,
      });
    }
  }

  return selos;
}

/** Ex.: "a sexta-feira" ou "o sábado". */
function nomeComArtigoDoDia(data: Date): string {
  const indice = data.getDay();
  return indice === 0 || indice === 6
    ? `o ${NOMES_DOS_DIAS[indice]}`
    : `a ${NOMES_DOS_DIAS[indice]}`;
}

export { nomeDoDiaDaSemana };

/** Rótulo amigável do nível de esforço (sem jargão técnico). */
export function descreverEsforco(nivel: number): { rotulo: string; cor: "leve" | "medio" | "alto" } {
  if (nivel > LIMITE_DE_ESFORCO_ALTO) return { rotulo: "Dia de muita energia", cor: "alto" };
  if (nivel > LIMITE_DE_ESFORCO_LEVE) return { rotulo: "Dia de energia média", cor: "medio" };
  return { rotulo: "Dia leve e tranquilo", cor: "leve" };
}
