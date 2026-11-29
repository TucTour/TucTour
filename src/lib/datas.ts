/*
  Funções de apoio para trabalhar com datas de viagem (calendário real).
  Tudo em português do Brasil e sempre no fuso horário do aparelho do turista.
*/

/** Zera as horas de uma data, deixando só o dia. */
export function inicioDoDia(data: Date): Date {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate());
}

/** Diz se duas datas caem no mesmo dia. */
export function mesmoDia(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Converte um texto "AAAA-MM-DD" em data. */
export function converterTextoEmData(texto: string): Date {
  const [ano, mes, dia] = texto.split("-").map(Number);
  return new Date(ano, mes - 1, dia);
}

/** Quantas noites existem entre o check-in e o check-out. */
export function contarNoites(entrada: Date, saida: Date): number {
  const umDia = 24 * 60 * 60 * 1000;
  const a = Date.UTC(entrada.getFullYear(), entrada.getMonth(), entrada.getDate());
  const b = Date.UTC(saida.getFullYear(), saida.getMonth(), saida.getDate());
  return Math.round((b - a) / umDia);
}

/** Hoje, no formato AAAA-MM-DD. Chame só no navegador, dentro de um clique ou depois da página abrir (nunca ao preparar a página no servidor). */
export function hojeEmTexto(): string {
  const agora = new Date();
  return `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}-${String(agora.getDate()).padStart(2, "0")}`;
}

/** Quantos dias faltam entre duas datas em texto AAAA-MM-DD (negativo se a segunda é anterior). */
export function diasEntreIso(deIso: string, ateIso: string): number {
  const [a1, m1, d1] = deIso.split("-").map(Number);
  const [a2, m2, d2] = ateIso.split("-").map(Number);
  return Math.round((Date.UTC(a2, m2 - 1, d2) - Date.UTC(a1, m1 - 1, d1)) / 86_400_000);
}

/** Soma (ou subtrai, se negativo) dias a uma data em texto AAAA-MM-DD. */
export function somarDiasIso(dataIso: string, dias: number): string {
  const [ano, mes, dia] = dataIso.split("-").map(Number);
  const nova = new Date(ano, mes - 1, dia + dias);
  return `${nova.getFullYear()}-${String(nova.getMonth() + 1).padStart(2, "0")}-${String(nova.getDate()).padStart(2, "0")}`;
}

/** Ex.: "qui, 12 nov". */
export function formatarDataCurta(data: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  })
    .format(data)
    .replace(/\./g, "");
}

/** Ex.: "12 de novembro de 2026". */
export function formatarDataLonga(data: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(data);
}

/** Ex.: "Novembro de 2026". */
export function nomeDoMes(data: Date): string {
  const texto = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(data);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** Lista de dias de um mês, com espaços vazios no começo para alinhar a semana. */
export function montarGradeDoMes(primeiroDiaDoMes: Date): (Date | null)[] {
  const ano = primeiroDiaDoMes.getFullYear();
  const mes = primeiroDiaDoMes.getMonth();
  const diaDaSemanaInicial = new Date(ano, mes, 1).getDay(); // 0 = domingo
  const totalDeDias = new Date(ano, mes + 1, 0).getDate();

  const grade: (Date | null)[] = [];
  for (let i = 0; i < diaDaSemanaInicial; i++) grade.push(null);
  for (let dia = 1; dia <= totalDeDias; dia++) grade.push(new Date(ano, mes, dia));
  return grade;
}
