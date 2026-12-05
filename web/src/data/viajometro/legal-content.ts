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
        `O Viajômetro ${cfg.brandName} é uma ferramenta gratuita de planejamento de viagens pelo Brasil, comprometida com a transparência e com a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018).`,
        ...(controllerDetails.length > 0
          ? controllerDetails
          : [
              "Você pode usar todo o Viajômetro — calendários, notas, marés e simulador de orçamento — sem criar conta ou informar seus dados pessoais.",
            ]),
      ],
    },
    {
      heading: "2. Quais dados podemos coletar",
      paragraphs: [
        "Só coletamos dados pessoais quando você escolhe recebê-los ou quando autoriza explicitamente:",
      ],
      bullets: [
        "Cronograma em PDF e alertas no WhatsApp (opcional): seu nome, número de WhatsApp (com DDD) e os detalhes da viagem simulada (destino, datas, aeroporto de origem, quantidade de viajantes e categoria de hospedagem), apenas quando você preenche o formulário e marca a confirmação LGPD.",
        "Medição de acesso (cookies de análise): páginas visitadas e cliques em botões de parceiros via Google Analytics 4 e Microsoft Clarity, carregados exclusivamente depois que você clica em Aceitar no aviso de cookies.",
        "Localização para procurar passeios (opcional): só quando você toca em usar sua localização e autoriza no navegador. A posição é enviada para fazer aquela busca e não é guardada nem registrada. Você também pode escolher uma cidade.",
        "Preferências no seu navegador: sua cidade/aeroporto de origem e sua escolha sobre cookies ficam salvas apenas no armazenamento local (localStorage) do seu próprio aparelho, para que você não precise preencher tudo de novo.",
      ],
    },
    {
      heading: "3. Para que usamos essas informações (finalidade e base legal)",
      paragraphs: [
        "Tratamos esses dados com base no seu consentimento livre e informado (art. 7º, inciso I, da LGPD), para:",
      ],
      bullets: [
        "Gerar o seu cronograma em PDF e enviar alertas úteis relacionados à viagem que você simulou (como mudanças de maré, previsão de chuva próxima da data ou lembretes de reserva).",
        "Entender quais destinos, filtros e botões realmente ajudam quem viaja, melhorando o funcionamento do site.",
      ],
    },
    {
      heading: "4. Compartilhamento e sites de parceiros",
      paragraphs: [
        "Não vendemos, alugamos ou trocamos seus dados pessoais com terceiros.",
        "Para guardar os pedidos do cronograma com segurança e medir o uso do site após seu aceite, utilizamos provedores especializados de tecnologia (como Supabase para o banco de dados e Google Analytics / Microsoft Clarity para medição).",
        "Ao clicar em links de hospedagem, passagens, pacotes, aluguel de carros, passeios ou seguro viagem (como Booking, Decolar, Civitatis, GetYourGuide, Rentcars ou Seguros Promo), você sai da TucTour e passa a navegar no ambiente desses parceiros, que possuem políticas de privacidade próprias.",
      ],
    },
    {
      heading: "5. Por quanto tempo guardamos os dados",
      paragraphs: [
        "Guardamos seu nome, WhatsApp, os parâmetros do cronograma e o registro do seu consentimento (versão do texto aceito e data) por até 12 meses a partir do pedido do PDF. Depois desse prazo, uma rotina automática apaga esses registros. Você pode pedir a exclusão antes disso a qualquer momento (veja a seção 6). Mantemos um registro interno das exclusões, sem o seu número de WhatsApp, apenas com uma identificação irreversível dele.",
      ],
    },
    {
      heading: "6. Seus direitos pela LGPD e como cancelar",
      paragraphs: [
        "De acordo com o art. 18 da LGPD, você pode a qualquer momento confirmar a existência de tratamento, acessar, corrigir ou solicitar a exclusão dos seus dados, bem como revogar seu consentimento.",
        cfg.contactEmail
          ? `Para pedir a exclusão dos seus dados ou revogar seu consentimento, escreva para ${cfg.contactEmail} informando o WhatsApp usado no pedido. Apagamos o seu cadastro e o registro de consentimento em até 15 dias.`
          : "Para pedir a exclusão dos seus dados ou revogar seu consentimento, use o canal de atendimento do site informando o WhatsApp usado no pedido. Apagamos o seu cadastro e o registro de consentimento em até 15 dias.",
      ],
    },
    {
      heading: "7. Atualizações desta política",
      paragraphs: [
        `Podemos atualizar este texto quando novos recursos forem lançados no Viajômetro. Última atualização: ${cfg.lastUpdated}.`,
      ],
    },
  ];
}

export function buildTermsSections(cfg: LegalConfig): LegalSection[] {
  const controllerDetails = formatControllerDetails(cfg);

  return [
    {
      heading: "1. Sobre o serviço",
      paragraphs: [
        `O Viajômetro ${cfg.brandName} é uma ferramenta gratuita e informativa para ajudar viajantes a escolher quando ir e para onde viajar no Brasil, cruzando dados climáticos, tábuas de marés, eventos regionais e estimativas de orçamento.`,
        ...(controllerDetails.length > 0 ? controllerDetails : []),
      ],
    },
    {
      heading: "2. Natureza informativa das notas, marés e preços",
      paragraphs: [
        "As notas por dia e por mês (Ouro, Prata, Bronze e Econômico) combinam estimativas de clima por mês, previsões de curto prazo, maré calculada de forma aproximada (não é a tábua oficial) e calendários culturais públicos.",
      ],
      bullets: [
        "O clima real pode variar em relação às estimativas; recomendamos sempre conferir a previsão próxima ao embarque.",
        "As alturas e horários de maré servem para planejamento turístico. Em passeios de barco ou piscinas naturais, siga sempre as orientações da Marinha e dos operadores locais no dia.",
        "Os valores exibidos no simulador de orçamento (aéreo, diárias de hotel e passeios) são estimativas sazonais de referência para ajudar na comparação — o preço final é sempre o exibido no momento da reserva no site do parceiro.",
      ],
    },
    {
      heading: "3. Links de parceiros e comissões (transparência)",
      paragraphs: [
        "Para manter o Viajômetro gratuito e sem anúncios invasivos, utilizamos links de afiliados para parceiros de viagem (como Booking, Decolar, Civitatis, GetYourGuide, Rentcars e Seguros Promo).",
        "Quando você acessa um parceiro por um desses links e conclui uma compra ou reserva, a TucTour pode receber uma pequena comissão — sem nenhum custo extra ou acréscimo no valor pago por você.",
        "Não intermediamos pagamentos nem emitimos passagens, reservas de hotel, locações ou apólices diretamente. Toda contratação, alteração, cancelamento ou suporte pós-venda ocorre diretamente entre você e o parceiro escolhido.",
      ],
    },
    {
      heading: "4. Uso adequado e propriedade intelectual",
      paragraphs: [
        "O conteúdo editorial, a metodologia de notas, o código e o layout do Viajômetro pertencem à TucTour. Você pode baixar e compartilhar seu cronograma em PDF para uso pessoal ou com seu grupo de viagem, sendo proibida a cópia automatizada ou revenda comercial das nossas bases e textos sem autorização.",
      ],
    },
    {
      heading: "5. Limitação de responsabilidade",
      paragraphs: [
        "Embora busquemos manter todos os dados e links atualizados, a TucTour não se responsabiliza por alterações climáticas inesperadas, fechamentos extraordinários de atrativos, mudanças de tarifa ou falhas nos serviços prestados por terceiros.",
      ],
    },
    {
      heading: "6. Contato e legislação aplicável",
      paragraphs: [
        cfg.contactEmail
          ? `Dúvidas sobre estes termos podem ser enviadas para ${cfg.contactEmail}.`
          : "Em caso de dúvidas sobre estes termos, utilize o canal oficial de contato divulgado no site.",
        `Estes Termos de Uso são regidos pelas leis da República Federativa do Brasil. Última atualização: ${cfg.lastUpdated}.`,
      ],
    },
  ];
}
