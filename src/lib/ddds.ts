/*
  DETECÇÃO AUTOMÁTICA DE DDD EMISSOR (SPEC.md, Seção 2, Tabelas 4 e 5)

  O DDD do WhatsApp mostra de onde a pessoa viaja. Os DDDs de grandes centros de alta renda
  são chamados de "Polos Emissores de Alta Renda": gente que costuma viajar de avião e
  gastar mais em passeios. Os 67 DDDs do Brasil estão listados abaixo.

  CLASSIFICAÇÃO INICIAL: a lista de "alta renda" é uma hipótese de negócio do Bora Viajar!
  (capitais e grandes centros). Ela pode ser ajustada aqui, em um único lugar,
  quando tivermos dados reais de vendas.
*/

export type InfoDoDdd = {
  ddd: string;
  uf: string;
  regiao: string;
  /** Verdadeiro para os polos emissores de alta renda. */
  altaRenda: boolean;
};

const DDDS_DE_ALTA_RENDA = new Set(["11", "13", "16", "19", "21", "27", "31", "41", "48", "51", "61", "62"]);

const REGIOES: [string, string, string][] = [
  ["11", "SP", "Grande São Paulo"],
  ["12", "SP", "Vale do Paraíba e Litoral Norte"],
  ["13", "SP", "Baixada Santista"],
  ["14", "SP", "Bauru e Marília"],
  ["15", "SP", "Sorocaba"],
  ["16", "SP", "Ribeirão Preto e São Carlos"],
  ["17", "SP", "São José do Rio Preto"],
  ["18", "SP", "Presidente Prudente"],
  ["19", "SP", "Campinas"],
  ["21", "RJ", "Rio de Janeiro"],
  ["22", "RJ", "Campos e Região dos Lagos"],
  ["24", "RJ", "Serra Fluminense e Sul do estado"],
  ["27", "ES", "Grande Vitória"],
  ["28", "ES", "Sul do Espírito Santo"],
  ["31", "MG", "Belo Horizonte"],
  ["32", "MG", "Juiz de Fora e Zona da Mata"],
  ["33", "MG", "Governador Valadares e Leste de Minas"],
  ["34", "MG", "Uberlândia e Triângulo Mineiro"],
  ["35", "MG", "Sul de Minas"],
  ["37", "MG", "Divinópolis e Centro-Oeste de Minas"],
  ["38", "MG", "Montes Claros e Norte de Minas"],
  ["41", "PR", "Curitiba"],
  ["42", "PR", "Ponta Grossa e Campos Gerais"],
  ["43", "PR", "Londrina"],
  ["44", "PR", "Maringá"],
  ["45", "PR", "Cascavel e Foz do Iguaçu"],
  ["46", "PR", "Sudoeste do Paraná"],
  ["47", "SC", "Joinville e Blumenau"],
  ["48", "SC", "Florianópolis"],
  ["49", "SC", "Chapecó e Oeste catarinense"],
  ["51", "RS", "Porto Alegre"],
  ["53", "RS", "Pelotas e Sul do estado"],
  ["54", "RS", "Caxias do Sul e Serra Gaúcha"],
  ["55", "RS", "Santa Maria e Oeste gaúcho"],
  ["61", "DF", "Brasília"],
  ["62", "GO", "Goiânia"],
  ["63", "TO", "Tocantins"],
  ["64", "GO", "Interior de Goiás"],
  ["65", "MT", "Cuiabá"],
  ["66", "MT", "Interior de Mato Grosso"],
  ["67", "MS", "Mato Grosso do Sul"],
  ["68", "AC", "Acre"],
  ["69", "RO", "Rondônia"],
  ["71", "BA", "Salvador"],
  ["73", "BA", "Sul da Bahia"],
  ["74", "BA", "Norte da Bahia"],
  ["75", "BA", "Feira de Santana e Recôncavo"],
  ["77", "BA", "Sudoeste da Bahia"],
  ["79", "SE", "Sergipe"],
  ["81", "PE", "Recife"],
  ["82", "AL", "Alagoas"],
  ["83", "PB", "Paraíba"],
  ["84", "RN", "Rio Grande do Norte"],
  ["85", "CE", "Fortaleza"],
  ["86", "PI", "Piauí"],
  ["87", "PE", "Interior de Pernambuco"],
  ["88", "CE", "Interior do Ceará"],
  ["89", "PI", "Interior do Piauí"],
  ["91", "PA", "Belém"],
  ["92", "AM", "Manaus"],
  ["93", "PA", "Oeste do Pará"],
  ["94", "PA", "Sul e Sudeste do Pará"],
  ["95", "RR", "Roraima"],
  ["96", "AP", "Amapá"],
  ["97", "AM", "Interior do Amazonas"],
  ["98", "MA", "São Luís"],
  ["99", "MA", "Interior do Maranhão"],
];

export const TABELA_DE_DDDS: InfoDoDdd[] = REGIOES.map(([ddd, uf, regiao]) => ({
  ddd,
  uf,
  regiao,
  altaRenda: DDDS_DE_ALTA_RENDA.has(ddd),
}));

const DDD_POR_NUMERO = new Map(TABELA_DE_DDDS.map((info) => [info.ddd, info]));

/** Informações do DDD (2 dígitos) ou null se o DDD não existir no Brasil. */
export function infoDoDdd(ddd: string): InfoDoDdd | null {
  return DDD_POR_NUMERO.get(ddd) ?? null;
}

export type LeituraDoDdd =
  | { estado: "vazio" }
  | { estado: "incompleto" }
  | { estado: "invalido"; ddd: string }
  | { estado: "ok"; info: InfoDoDdd };

/** Lê o DDD de um telefone digitado (com ou sem +55, parênteses ou traços), ainda enquanto a pessoa digita. */
export function lerDddDoTelefone(texto: string): LeituraDoDdd {
  let digitos = texto.replace(/\D/g, "");
  if (digitos.startsWith("55") && digitos.length > 11) digitos = digitos.slice(2);
  if (digitos.length === 0) return { estado: "vazio" };
  if (digitos.length < 2) return { estado: "incompleto" };
  const ddd = digitos.slice(0, 2);
  const info = infoDoDdd(ddd);
  return info ? { estado: "ok", info } : { estado: "invalido", ddd };
}
