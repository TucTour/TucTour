import type { LegalConfig } from "@/lib/viajometro/legal-config";

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

function formatControllerDetails(cfg: LegalConfig): string[] {
  const details: string[] = [];
  if (cfg.entityName) {
    details.push(`Responsável legal: ${cfg.entityName}.`);
  }
  if (cfg.document) {
    details.push(`CNPJ: ${cfg.document}.`);
  }
  if (cfg.contactEmail) {
    details.push(`Canal de atendimento e privacidade: ${cfg.contactEmail}.`);
  }
  return details;
}

export function buildPrivacySections(cfg: LegalConfig): LegalSection[] {
  const controllerDetails = formatControllerDetails(cfg);

  return [
    {
      heading: "1. Quem cuida dos seus dados",
      paragraphs: [
        `O Viajômetro ${cfg.brandName} é uma ferramenta gratuita de planejamento de viagens pelo Brasil, comprometida com a transparência e com a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018).`,
        ...(controllerDetails.length > 0
          ? controllerDetails
          : ["Você usa o Viajômetro sem criar conta e sem informar nome, e-mail ou telefone."]),
      ],
    },
    {
      heading: "2. Quais dados podemos coletar",
      paragraphs: ["Não pedimos dados de identificação. O que pode ser tratado é:"],
      bullets: [
        "Medição de uso do próprio site: ações como abrir um destino ou marcar Quero ir, com um identificador aleatório que dura só enquanto a aba está aberta e não identifica ninguém.",
        "Cookies de análise (Google Analytics 4 e Microsoft Clarity): carregados somente depois que você clica em Aceitar no aviso de cookies.",
        "Localização para procurar passeios (opcional): só quando você toca em usar sua localização e autoriza no navegador. A posição é enviada para fazer aquela busca e não é guardada nem registrada. Você também pode escolher uma cidade.",
        "Frase que você escreve para descrever o passeio (opcional): pode ser lida por um serviço de inteligência artificial externo para entender o pedido. Não escreva dados pessoais.",
        "Mensagens para o Tuc: são enviadas ao nosso servidor para montar a resposta. Não são guardadas nem lidas por inteligência artificial externa. Não escreva dados pessoais.",
        "Preferências no seu navegador: sua escolha sobre cookies fica no armazenamento local do seu aparelho. Lista Quero ir, comparação e roteiro também ficam só no seu aparelho; filtros e conversa com o Tuc valem até você recarregar a página.",
      ],
    },
    {
      heading: "3. Para que usamos essas informações",
      paragraphs: ["Para responder ao que você pediu e entender o que ajuda quem viaja, melhorando o site. Os cookies de análise dependem do seu consentimento (art. 7º, inciso I, da LGPD)."],
    },
    {
      heading: "4. Compartilhamento",
      paragraphs: [
        "Não vendemos, alugamos ou trocamos dados com terceiros.",
        "Usamos fornecedores de tecnologia para hospedar o site e o banco de dados, medir o uso depois do seu aceite e interpretar a frase de busca de passeios.",
      ],
    },
    {
      heading: "5. Seus direitos pela LGPD",
      paragraphs: [
        "Pelo art. 18 da LGPD você pode confirmar a existência de tratamento, pedir acesso, correção ou exclusão e revogar seu consentimento. Para retirar o aceite dos cookies, limpe os dados do site no navegador.",
        cfg.contactEmail ? `Escreva para ${cfg.contactEmail}.` : "Use o canal de atendimento do site.",
      ],
    },
    {
      heading: "6. Atualizações desta política",
      paragraphs: [`Podemos atualizar este texto quando houver recursos novos. Última atualização: ${cfg.lastUpdated}.`],
    },
  ];
}

export function buildTermsSections(cfg: LegalConfig): LegalSection[] {
  const controllerDetails = formatControllerDetails(cfg);

  return [
    {
      heading: "1. Sobre o serviço",
      paragraphs: [
        `O Viajômetro ${cfg.brandName} é um serviço gratuito e informativo para ajudar a escolher quando ir e para onde viajar no Brasil.`,
        ...controllerDetails,
      ],
    },
    {
      heading: "2. Natureza das notas, clima e preços",
      paragraphs: ["Notas, climas, preços, durações, distâncias e mapas do Viajômetro são estimativas. Não são cotação, oferta nem previsão do tempo."],
      bullets: [
        "Confirme preços, horários e condições com quem presta o serviço antes de ir.",
        "Passeios perto de você vêm de dados abertos do OpenStreetMap e podem estar desatualizados.",
        "Nada é reservado ou vendido pelo site.",
      ],
    },
    {
      heading: "3. Links de lojas e de pesquisa",
      paragraphs: [
        "O site abre buscas no Mercado Livre e no Google (voos, ônibus, rotas e mapas). Você sai da TucTour e passa a seguir as regras desses sites.",
        "Quando houver identificador de afiliado configurado, a TucTour pode receber uma comissão por compras feitas a partir dos links do Mercado Livre, sem custo extra para você. As sugestões não alteram a nota nem a ordem dos destinos.",
      ],
    },
    {
      heading: "4. Uso adequado e propriedade intelectual",
      paragraphs: ["O conteúdo editorial, a metodologia das notas, o código e o layout pertencem à TucTour. Fotos e dados de terceiros seguem as próprias licenças, creditadas no site."],
    },
    {
      heading: "5. Limitação de responsabilidade",
      paragraphs: ["A TucTour não se responsabiliza por mudanças de clima, de preço, fechamento de atrativos ou falhas de serviços de terceiros."],
    },
    {
      heading: "6. Contato e legislação aplicável",
      paragraphs: [
        cfg.contactEmail ? `Dúvidas sobre estes termos: ${cfg.contactEmail}.` : "Em caso de dúvidas, use o canal de atendimento do site.",
        `Estes termos são regidos pelas leis do Brasil. Última atualização: ${cfg.lastUpdated}.`,
      ],
    },
  ];
}
