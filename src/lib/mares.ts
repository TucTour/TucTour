/*
  MARÉ (ESTIMATIVA DE DEMONSTRAÇÃO)

  IMPORTANTE: enquanto não conectamos a tábua de marés oficial da Marinha do Brasil,
  esta função calcula uma ESTIMATIVA matemática (duas marés baixas por dia, cerca de
  50 minutos mais tarde a cada dia, e marés mais baixas perto da lua nova e cheia).
  Quando a tábua oficial for conectada, basta trocar o conteúdo de `maresDoDia`.
  Por isso a tela mostra o aviso "horário ilustrativo".
*/

export type MareBaixa = {
  /** Minutos desde meia-noite (0 a 1439). */
  minutoDoDia: number;
  /** Altura da maré em metros (ex.: 0.1). */
  alturaEmMetros: number;
};

const PERIODO_DA_MARE_EM_MINUTOS = 12 * 60 + 25; // ~12h25
const PERIODO_LUA_EM_DIAS = 14.77;
// Data de referência de uma maré baixa de sizígia (lua nova), em dias desde 01/01/2026.
const MARE_BAIXA_DE_REFERENCIA_EM_MINUTOS = 10 * 60 + 30;

function diasDesdeReferencia(data: Date): number {
  const referencia = Date.UTC(2026, 0, 1);
  const alvo = Date.UTC(data.getFullYear(), data.getMonth(), data.getDate());
  return Math.round((alvo - referencia) / (24 * 60 * 60 * 1000));
}

/** Calcula as marés baixas estimadas de um dia (de 1 a 3 ocorrências). */
export function maresBaixasDoDia(data: Date): MareBaixa[] {
  const dias = diasDesdeReferencia(data);
  const minutosDesdeReferencia = dias * 24 * 60;

  // Altura da maré baixa varia com o ciclo da lua: de 0,1 m (sizígia) a 0,5 m (quadratura).
  const fase = (2 * Math.PI * dias) / PERIODO_LUA_EM_DIAS;
  const alturaDaBaixa = 0.3 + 0.2 * Math.cos(fase * 2) * -1; // 0,1 a 0,5
  const alturaArredondada = Math.round(Math.max(0.1, alturaDaBaixa) * 10) / 10;

  const resultado: MareBaixa[] = [];
  // Procura todas as marés baixas que caem dentro deste dia.
  const inicioDoDiaEmMinutos = minutosDesdeReferencia;
  const fimDoDiaEmMinutos = minutosDesdeReferencia + 24 * 60;
  const primeiraBaixa =
    MARE_BAIXA_DE_REFERENCIA_EM_MINUTOS +
    Math.floor(
      (inicioDoDiaEmMinutos - MARE_BAIXA_DE_REFERENCIA_EM_MINUTOS) /
        PERIODO_DA_MARE_EM_MINUTOS,
    ) *
      PERIODO_DA_MARE_EM_MINUTOS;

  for (
    let momento = primeiraBaixa;
    momento < fimDoDiaEmMinutos;
    momento += PERIODO_DA_MARE_EM_MINUTOS
  ) {
    if (momento >= inicioDoDiaEmMinutos) {
      resultado.push({
        minutoDoDia: Math.round(momento - inicioDoDiaEmMinutos),
        alturaEmMetros: alturaArredondada,
      });
    }
  }
  return resultado;
}

/** Melhor maré baixa para passear de dia (entre 08h00 e 14h00), se houver. */
export function melhorMareDeManha(data: Date): MareBaixa | null {
  const candidatas = maresBaixasDoDia(data).filter(
    (mare) => mare.minutoDoDia >= 8 * 60 && mare.minutoDoDia <= 14 * 60,
  );
  if (candidatas.length === 0) return null;
  return candidatas[0];
}

/** Ex.: 680 -> "11h20". */
export function formatarMinutosComoHorario(minutos: number): string {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return `${String(horas).padStart(2, "0")}h${String(resto).padStart(2, "0")}`;
}

/** Ex.: 0.1 -> "0,1 m". */
export function formatarAlturaDaMare(altura: number): string {
  return `${altura.toFixed(1).replace(".", ",")} m`;
}

/** A regra do SPEC: maré baixa boa para piscinas naturais é de 0,0 m a 0,3 m. */
export function mareEhBoaParaPiscinas(mare: MareBaixa | null): boolean {
  return Boolean(mare && mare.alturaEmMetros <= 0.3);
}
