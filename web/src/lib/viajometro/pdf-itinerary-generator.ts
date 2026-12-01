import type { DynamicOriginBudgetEstimate } from "@/data/viajometro/airports-and-routes";
import type { MonthNumber, ViajometroCityModel } from "@/data/viajometro/types";
import { MONTH_NAMES_FULL } from "./city-adapter";
import { formatIsoToBr } from "./affiliate-links";

export interface ViajometroPdfPartnerLinks {
  cityPageUrl: string;
  decolarPackageUrl: string | null;
  flightsUrl: string | null;
  bookingMainUrl: string;
  carRentalUrl: string;
  insuranceUrl: string;
  neighborhoodUrls: Array<{
    name: string;
    vibe: string;
    idealFor: string;
    bookingUrl: string;
  }>;
  experienceUrls: Array<{
    title: string;
    category: string;
    duration: string;
    bestMonthsHint: string;
    url: string;
  }>;
}

export interface PdfDailyScheduleRow {
  isoDate: string;
  weekdayLabel: string;
  score: number;
  tierLabel: string;
  tideOrBiome: string;
  alertLabel: string | null;
}

export interface PdfPhenomenonHighlight {
  badge: string;
  title: string;
  detail: string;
}

export interface ViajometroPdfInput {
  travelerName: string;
  city: ViajometroCityModel;
  checkInIso: string;
  checkOutIso: string;
  selectedMonth: MonthNumber;
  selectedYear: number;
  nightsCount: number;
  daysCount: number;
  tripScore: number;
  tierLabel: string;
  tempMinC: number;
  tempMaxC: number;
  rainfallMm: number;
  tideOrBiomeSummary: string;
  budget: DynamicOriginBudgetEstimate;
  budgetTierLabel: string;
  links: ViajometroPdfPartnerLinks;
  generatedDateBr: string;
  dailyRows?: PdfDailyScheduleRow[];
  phenomenaAndEvents?: PdfPhenomenonHighlight[];
  weekdayAlerts?: Array<{ shortTag: string; friendlyNote: string }>;
  weatherProofPlans?: string[];
}

interface PdfLinkRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  uri: string;
}

interface PdfPageBuilder {
  commands: string[];
  links: PdfLinkRect[];
  yTop: number;
}

const PAGE_W = 595;
const PAGE_H = 842;
const MARGIN_X = 42;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const BOTTOM_LIMIT_Y = 60;

// Mapa Unicode -> WinAnsi (Windows-1252) para escrita em PDF sem libs externas
const WIN_ANSI_EXTENDED: Record<number, number> = {
  0x20ac: 0x80, // €
  0x201a: 0x82,
  0x0192: 0x83,
  0x201e: 0x84,
  0x2026: 0x85, // …
  0x2020: 0x86,
  0x2021: 0x87,
  0x02c6: 0x88,
  0x2030: 0x89,
  0x0160: 0x8a,
  0x2039: 0x8b,
  0x0152: 0x8c,
  0x017d: 0x8e,
  0x2018: 0x91,
  0x2019: 0x92,
  0x201c: 0x93,
  0x201d: 0x94,
  0x2022: 0x95, // •
  0x2013: 0x96, // –
  0x2014: 0x97, // —
  0x02dc: 0x98,
  0x2122: 0x99,
  0x0161: 0x9a,
  0x203a: 0x9b,
  0x0153: 0x9c,
  0x017e: 0x9e,
  0x0178: 0x9f,
};

function sanitizeForPdfText(raw: string): string {
  return raw
    .replace(/\u2192/g, "->")
    .replace(/\u2190/g, "<-")
    .replace(/\u00a0/g, " ")
    .replace(/[\uFE00-\uFE0F\u200D]/g, "")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function encodeWinAnsiHex(raw: string): string {
  const clean = sanitizeForPdfText(raw);
  let hex = "";
  for (let i = 0; i < clean.length; i += 1) {
    const code = clean.charCodeAt(i);
    let byte = 0x3f; // '?'
    if (code >= 0x20 && code <= 0x7e) {
      byte = code;
    } else if (code >= 0xa0 && code <= 0xff) {
      byte = code;
    } else if (code in WIN_ANSI_EXTENDED) {
      byte = WIN_ANSI_EXTENDED[code];
    }
    hex += byte.toString(16).toUpperCase().padStart(2, "0");
  }
  return `<${hex}>`;
}

function escapePdfUriLiteral(uri: string): string {
  return uri
    .replace(/[^\x20-\x7e]/g, (ch) => encodeURIComponent(ch))
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function measureApproxCharWidth(fontSize: number, bold: boolean): number {
  return fontSize * (bold ? 0.56 : 0.52);
}

function wrapTextLines(
  rawText: string,
  maxWidthPt: number,
  fontSize: number,
  bold = false
): string[] {
  const clean = sanitizeForPdfText(rawText);
  if (!clean) return [];
  const maxChars = Math.max(
    18,
    Math.floor(maxWidthPt / measureApproxCharWidth(fontSize, bold))
  );
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    if (!current) {
      current = word;
      continue;
    }
    if (`${current} ${word}`.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function pdfYFromTop(yFromTop: number): number {
  return PAGE_H - yFromTop;
}

function formatBrlPlain(amount: number): string {
  return `R$ ${amount.toLocaleString("pt-BR")}`;
}

export function generateViajometroItineraryPdfBytes(
  input: ViajometroPdfInput
): Uint8Array {
  const pages: PdfPageBuilder[] = [];

  function createContinuationPage(isFirst: boolean): PdfPageBuilder {
    const page: PdfPageBuilder = {
      commands: [],
      links: [],
      yTop: isFirst ? 114 : 68,
    };

    if (isFirst) {
      // Cabeçalho principal Navy + faixa dourada
      page.commands.push(
        "0.004 0.118 0.412 rg",
        `0 ${PAGE_H - 92} ${PAGE_W} 92 re f`,
        "0.769 0.627 0.408 rg",
        `0 ${PAGE_H - 96} ${PAGE_W} 4 re f`,
        "BT",
        "/F2 9 Tf",
        "0.902 0.824 0.643 rg",
        `${MARGIN_X} ${pdfYFromTop(26)} Td`,
        `${encodeWinAnsiHex("TUCTOUR  |  VIAJOMETRO DO BRASIL")} Tj`,
        "ET",
        "BT",
        "/F2 19 Tf",
        "1 1 1 rg",
        `${MARGIN_X} ${pdfYFromTop(52)} Td`,
        `${encodeWinAnsiHex(`${input.city.name} (${input.city.state})`)} Tj`,
        "ET",
        "BT",
        "/F1 10 Tf",
        "0.92 0.94 0.98 rg",
        `${MARGIN_X} ${pdfYFromTop(74)} Td`,
        `${encodeWinAnsiHex(
          `Cronograma personalizado para ${input.travelerName}  |  Emitido em ${input.generatedDateBr}`
        )} Tj`,
        "ET"
      );
    } else {
      page.commands.push(
        "0.004 0.118 0.412 rg",
        `0 ${PAGE_H - 44} ${PAGE_W} 44 re f`,
        "0.769 0.627 0.408 rg",
        `0 ${PAGE_H - 46} ${PAGE_W} 2 re f`,
        "BT",
        "/F2 11 Tf",
        "1 1 1 rg",
        `${MARGIN_X} ${pdfYFromTop(28)} Td`,
        `${encodeWinAnsiHex(
          `TucTour | Viajometro  |  ${input.city.name} (${input.city.state})  |  ${input.travelerName}`
        )} Tj`,
        "ET"
      );
    }

    pages.push(page);
    return page;
  }

  let currentPage = createContinuationPage(true);

  function ensureSpace(heightNeededPt: number) {
    if (currentPage.yTop + heightNeededPt > PAGE_H - BOTTOM_LIMIT_Y) {
      currentPage = createContinuationPage(false);
    }
  }

  function drawSectionTitle(title: string) {
    ensureSpace(32);
    const yBaseline = currentPage.yTop + 14;
    currentPage.commands.push(
      "0.769 0.627 0.408 rg",
      `${MARGIN_X} ${pdfYFromTop(yBaseline + 5)} ${CONTENT_W} 1.2 re f`,
      "BT",
      "/F2 12.5 Tf",
      "0.004 0.118 0.412 rg",
      `${MARGIN_X} ${pdfYFromTop(yBaseline)} Td`,
      `${encodeWinAnsiHex(title)} Tj`,
      "ET"
    );
    currentPage.yTop += 26;
  }

  function drawParagraph(
    text: string,
    options?: {
      x?: number;
      maxWidth?: number;
      fontSize?: number;
      bold?: boolean;
      rgb?: string;
      lineGap?: number;
      afterGap?: number;
    }
  ) {
    const x = options?.x ?? MARGIN_X;
    const maxWidth = options?.maxWidth ?? CONTENT_W;
    const fontSize = options?.fontSize ?? 10;
    const bold = options?.bold ?? false;
    const rgb = options?.rgb ?? "0.15 0.19 0.27";
    const lineGap = options?.lineGap ?? fontSize + 4;
    const afterGap = options?.afterGap ?? 4;

    const lines = wrapTextLines(text, maxWidth, fontSize, bold);
    for (const line of lines) {
      ensureSpace(lineGap + 2);
      const yBase = currentPage.yTop + fontSize;
      currentPage.commands.push(
        "BT",
        `/${bold ? "F2" : "F1"} ${fontSize} Tf`,
        `${rgb} rg`,
        `${x} ${pdfYFromTop(yBase)} Td`,
        `${encodeWinAnsiHex(line)} Tj`,
        "ET"
      );
      currentPage.yTop += lineGap;
    }
    currentPage.yTop += afterGap;
  }

  function drawClickableLinkLine(
    label: string,
    uri: string,
    x = MARGIN_X,
    fontSize = 9.5
  ) {
    const cleanLabel = sanitizeForPdfText(label);
    if (!cleanLabel || !uri) return;
    const lineHeight = fontSize + 6;
    ensureSpace(lineHeight + 2);

    const yBase = currentPage.yTop + fontSize;
    const approxWidth = Math.min(
      CONTENT_W - (x - MARGIN_X),
      Math.max(90, cleanLabel.length * measureApproxCharWidth(fontSize, true))
    );

    currentPage.commands.push(
      "BT",
      `/F2 ${fontSize} Tf`,
      "0.004 0.216 0.631 rg",
      `${x} ${pdfYFromTop(yBase)} Td`,
      `${encodeWinAnsiHex(cleanLabel)} Tj`,
      "ET",
      "0.004 0.216 0.631 rg",
      `${x} ${pdfYFromTop(yBase + 2)} ${approxWidth} 0.7 re f`
    );

    currentPage.links.push({
      x1: x,
      y1: pdfYFromTop(yBase + 4),
      x2: x + approxWidth,
      y2: pdfYFromTop(yBase - fontSize - 2),
      uri,
    });

    currentPage.yTop += lineHeight;
  }

  // 1. RESUMO EXECUTIVO DA VIAGEM
  const periodLabel = `${formatIsoToBr(input.checkInIso)} a ${formatIsoToBr(
    input.checkOutIso
  )} (${input.daysCount} ${input.daysCount === 1 ? "dia" : "dias"} / ${
    input.nightsCount
  } ${input.nightsCount === 1 ? "noite" : "noites"})`;

  const flightSummary =
    input.budget.isRoadTrip || input.budget.sameAirportAsDest
      ? "Sem aereo (viagem de carro/local)"
      : input.budget.originAirport
        ? `Aereo est. (${input.budget.originAirport.code} -> ${input.budget.destAirport.iata}): ~${formatBrlPlain(
            input.budget.flightTotalBRL
          )}`
        : `Aereo nacional est.: ~${formatBrlPlain(input.budget.flightTotalBRL)}`;

  const budgetBreakdown = `${flightSummary} | Hotel (${input.budgetTierLabel}, ~${formatBrlPlain(
    input.budget.hotelNightBRL
  )}/noite): ~${formatBrlPlain(input.budget.hotelTotalBRL)} | Passeios: ~${formatBrlPlain(
    input.budget.toursTotalBRL
  )}`;

  const summaryBoxLines = [
    `Datas sugeridas: ${periodLabel}`,
    `Classificacao do Viajometro: ${input.tierLabel} - Nota ${input.tripScore}/100`,
    `Clima esperado: ${input.tempMinC}C a ${input.tempMaxC}C (chuva media de ${input.rainfallMm}mm/mes)`,
    `Mare e natureza: ${input.tideOrBiomeSummary}`,
    `Estimativa total (${input.budget.travelersCount} ${
      input.budget.travelersCount === 1 ? "pessoa" : "pessoas"
    }): ~${formatBrlPlain(input.budget.totalBRL)}`,
    budgetBreakdown,
  ];

  const wrappedSummaryCount = summaryBoxLines.reduce(
    (sum, item) => sum + wrapTextLines(item, CONTENT_W - 24, 9.5, false).length,
    0
  );
  const summaryBoxHeight = 28 + wrappedSummaryCount * 14;
  ensureSpace(summaryBoxHeight + 10);

  const boxTopY = currentPage.yTop;
  currentPage.commands.push(
    "0.988 0.976 0.949 rg",
    `${MARGIN_X} ${pdfYFromTop(boxTopY + summaryBoxHeight)} ${CONTENT_W} ${summaryBoxHeight} re f`,
    "0.898 0.878 0.835 RG",
    "1 w",
    `${MARGIN_X} ${pdfYFromTop(boxTopY + summaryBoxHeight)} ${CONTENT_W} ${summaryBoxHeight} re S`
  );

  currentPage.yTop += 12;
  drawParagraph(`RESUMO DA SUA VIAGEM EM ${input.city.name.toUpperCase()}`, {
    x: MARGIN_X + 12,
    maxWidth: CONTENT_W - 24,
    fontSize: 10,
    bold: true,
    rgb: "0.004 0.118 0.412",
    lineGap: 14,
    afterGap: 2,
  });

  for (const row of summaryBoxLines) {
    drawParagraph(row, {
      x: MARGIN_X + 12,
      maxWidth: CONTENT_W - 24,
      fontSize: 9.5,
      bold: row.startsWith("Estimativa total") || row.startsWith("Datas sugeridas"),
      rgb: "0.14 0.18 0.25",
      lineGap: 13.5,
      afterGap: 1,
    });
  }
  currentPage.yTop += 12;

  // 2. ATALHOS PRÁTICOS COM DATAS JÁ PREENCHIDAS
  drawSectionTitle("Links Prontos com Suas Datas (Clique para Abrir)");
  if (input.links.decolarPackageUrl) {
    drawClickableLinkLine(
      `-> Ver Pacote Pronto na Decolar (Voo + Hotel · ${formatIsoToBr(
        input.checkInIso
      )} a ${formatIsoToBr(input.checkOutIso)})`,
      input.links.decolarPackageUrl
    );
  }
  if (input.links.flightsUrl) {
    drawClickableLinkLine(
      "-> Pesquisar apenas Voos para estas datas",
      input.links.flightsUrl
    );
  }
  drawClickableLinkLine(
    `-> Ver Hoteis em ${input.city.name} no Booking (datas e adultos preenchidos)`,
    input.links.bookingMainUrl
  );
  drawClickableLinkLine(
    "-> Comparar Aluguel de Carro na Rentcars com retirada na sua chegada",
    input.links.carRentalUrl
  );
  drawClickableLinkLine(
    "-> Cotar Seguro Viagem Nacional para o periodo",
    input.links.insuranceUrl
  );
  drawClickableLinkLine(
    `-> Reabrir calendario interativo de ${input.city.name} na TucTour | Viajometro`,
    input.links.cityPageUrl
  );
  currentPage.yTop += 8;

  // 3. ONDE FICAR (BAIRROS + BOOKING)
  drawSectionTitle(`Onde Ficar em ${input.city.name}`);
  for (const area of input.links.neighborhoodUrls) {
    ensureSpace(64);
    drawParagraph(area.name, {
      fontSize: 10.5,
      bold: true,
      rgb: "0.004 0.118 0.412",
      lineGap: 14,
      afterGap: 1,
    });
    drawParagraph(area.vibe, {
      fontSize: 9.5,
      rgb: "0.22 0.26 0.34",
      lineGap: 13,
      afterGap: 1,
    });
    drawParagraph(`Ideal para: ${area.idealFor}`, {
      fontSize: 9,
      bold: true,
      rgb: "0.29 0.33 0.41",
      lineGap: 12.5,
      afterGap: 1,
    });
    drawClickableLinkLine(
      `-> Ver hoteis em ${area.name} no Booking`,
      area.bookingUrl,
      MARGIN_X + 4,
      9
    );
    currentPage.yTop += 4;
  }
  currentPage.yTop += 4;

  // 4. PRINCIPAIS EXPERIÊNCIAS
  drawSectionTitle(`O que Colocar no Roteiro de ${input.city.name}`);
  for (const exp of input.links.experienceUrls) {
    ensureSpace(58);
    drawParagraph(`[${exp.category}] ${exp.title}`, {
      fontSize: 10,
      bold: true,
      rgb: "0.004 0.118 0.412",
      lineGap: 13.5,
      afterGap: 1,
    });
    drawParagraph(
      `Duracao media: ${exp.duration}  |  Melhor epoca: ${exp.bestMonthsHint}`,
      {
        fontSize: 9,
        rgb: "0.29 0.33 0.41",
        lineGap: 12.5,
        afterGap: 1,
      }
    );
    drawClickableLinkLine(
      "-> Conferir passeio e disponibilidade",
      exp.url,
      MARGIN_X + 4,
      9
    );
    currentPage.yTop += 4;
  }
  currentPage.yTop += 4;

  // 5. MAPA DIA A DIA DO SEU PERÍODO (CLIMA, MARÉ/BIOMA E ALERTAS)
  if (input.dailyRows && input.dailyRows.length > 0) {
    drawSectionTitle("Mapa Dia a Dia do Seu Periodo");
    for (const row of input.dailyRows) {
      ensureSpace(row.alertLabel ? 42 : 26);
      drawParagraph(
        `${row.weekdayLabel} ${formatIsoToBr(row.isoDate)}  |  Nota ${row.score}/100 (${row.tierLabel})  |  ${row.tideOrBiome}`,
        {
          fontSize: 9.5,
          bold: true,
          rgb: "0.004 0.118 0.412",
          lineGap: 13,
          afterGap: row.alertLabel ? 1 : 3,
        }
      );
      if (row.alertLabel) {
        drawParagraph(`Atencao do dia: ${row.alertLabel}`, {
          x: MARGIN_X + 10,
          maxWidth: CONTENT_W - 10,
          fontSize: 9,
          rgb: "0.38 0.25 0.08",
          lineGap: 12.5,
          afterGap: 3,
        });
      }
    }
    currentPage.yTop += 4;
  }

  // 6. INTELIGÊNCIA LOCAL: FENÔMENOS, FECHAMENTOS E PLANO B
  const hasLocalIntel =
    (input.phenomenaAndEvents && input.phenomenaAndEvents.length > 0) ||
    (input.weekdayAlerts && input.weekdayAlerts.length > 0) ||
    (input.weatherProofPlans && input.weatherProofPlans.length > 0);

  if (hasLocalIntel) {
    drawSectionTitle("Inteligencia Local: Fenomenos, Fechamentos e Plano B");
    for (const ph of input.phenomenaAndEvents ?? []) {
      ensureSpace(44);
      drawParagraph(`[${ph.badge}] ${ph.title}`, {
        fontSize: 9.5,
        bold: true,
        rgb: "0.004 0.118 0.412",
        lineGap: 13,
        afterGap: 1,
      });
      drawParagraph(ph.detail, {
        x: MARGIN_X + 10,
        maxWidth: CONTENT_W - 10,
        fontSize: 9,
        rgb: "0.22 0.26 0.34",
        lineGap: 12.5,
        afterGap: 4,
      });
    }

    for (const rule of input.weekdayAlerts ?? []) {
      ensureSpace(34);
      drawParagraph(`Funcionamento: ${rule.friendlyNote}`, {
        fontSize: 9,
        bold: true,
        rgb: "0.24 0.28 0.36",
        lineGap: 12.5,
        afterGap: 4,
      });
    }

    if (input.weatherProofPlans && input.weatherProofPlans.length > 0) {
      ensureSpace(36);
      drawParagraph("Plano B para dias de chuva ou vento:", {
        fontSize: 9.5,
        bold: true,
        rgb: "0.059 0.463 0.431",
        lineGap: 13,
        afterGap: 2,
      });
      for (const plan of input.weatherProofPlans) {
        drawParagraph(`- ${plan}`, {
          x: MARGIN_X + 10,
          maxWidth: CONTENT_W - 10,
          fontSize: 9,
          rgb: "0.22 0.26 0.34",
          lineGap: 12.5,
          afterGap: 2,
        });
      }
      currentPage.yTop += 4;
    }
  }

  // 7. BASTIDORES: HORÁRIOS DE LUZ PARA FOTOS, CONFORTO E ANTECEDÊNCIA
  drawSectionTitle("Bastidores: Fotos, Conforto e Reserva");
  const acc = input.city.accessibilitySummary;
  drawParagraph(
    `Conforto nos passeios: ${acc.airConditionedCount} de ${acc.totalTours} roteiros com transporte climatizado, ${acc.noBoatLadderCount} de ${acc.totalTours} sem escada de barco e ${acc.flatTerrainCount} em terreno plano.`,
    {
      fontSize: 9.5,
      rgb: "0.18 0.22 0.30",
      lineGap: 13,
      afterGap: 3,
    }
  );
  drawParagraph(
    `Antecedencia recomendada: ${input.city.scarcityProfile.advanceBookingTip}`,
    {
      fontSize: 9.5,
      rgb: "0.18 0.22 0.30",
      lineGap: 13,
      afterGap: 5,
    }
  );
  for (const spot of input.city.photoHighlights) {
    ensureSpace(36);
    drawParagraph(`Foto - ${spot.name} (${spot.idealTimeWindow})`, {
      fontSize: 9.5,
      bold: true,
      rgb: "0.004 0.118 0.412",
      lineGap: 13,
      afterGap: 1,
    });
    drawParagraph(spot.framingTip, {
      x: MARGIN_X + 10,
      maxWidth: CONTENT_W - 10,
      fontSize: 9,
      rgb: "0.22 0.26 0.34",
      lineGap: 12.5,
      afterGap: 4,
    });
  }
  currentPage.yTop += 4;

  // 8. CUIDADOS LOCAIS
  drawSectionTitle(`Cuidados Locais e Dicas antes de Viajar`);
  input.city.localCares.forEach((care, idx) => {
    ensureSpace(44);
    drawParagraph(`${idx + 1}. ${care.title}`, {
      fontSize: 10,
      bold: true,
      rgb: "0.004 0.118 0.412",
      lineGap: 13.5,
      afterGap: 1,
    });
    drawParagraph(care.detail, {
      x: MARGIN_X + 10,
      maxWidth: CONTENT_W - 10,
      fontSize: 9.5,
      rgb: "0.22 0.26 0.34",
      lineGap: 13,
      afterGap: 5,
    });
  });

  // Adiciona rodapé em todas as páginas
  const totalPages = pages.length;
  pages.forEach((page, index) => {
    const pageNum = index + 1;
    page.commands.push(
      "0.898 0.878 0.835 rg",
      `${MARGIN_X} 42 ${CONTENT_W} 0.8 re f`,
      "BT",
      "/F1 8 Tf",
      "0.42 0.46 0.54 rg",
      `${MARGIN_X} 28 Td`,
      `${encodeWinAnsiHex(
        "TucTour | Viajometro - Dados climatologicos INMET, mares DHN e links oficiais sem custo extra."
      )} Tj`,
      "ET",
      "BT",
      "/F2 8 Tf",
      "0.004 0.118 0.412 rg",
      `${PAGE_W - MARGIN_X - 58} 28 Td`,
      `${encodeWinAnsiHex(`Pagina ${pageNum} de ${totalPages}`)} Tj`,
      "ET"
    );
  });

  // Monta objetos PDF 1.4 em ASCII puro
  const objects: string[] = [];
  const pushObj = (body: string): number => {
    objects.push(body);
    return objects.length; // 1-based ID
  };

  const catalogId = pushObj(""); // placeholder 1
  const pagesId = pushObj(""); // placeholder 2
  const fontRegularId = pushObj(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"
  );
  const fontBoldId = pushObj(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"
  );

  const pageIds: number[] = [];

  for (const p of pages) {
    const streamBody = p.commands.join("\n");
    const contentId = pushObj(
      `<< /Length ${streamBody.length} >>\nstream\n${streamBody}\nendstream`
    );

    const annotIds: number[] = [];
    for (const link of p.links) {
      const annotId = pushObj(
        `<< /Type /Annot /Subtype /Link /Rect [${link.x1.toFixed(1)} ${link.y1.toFixed(
          1
        )} ${link.x2.toFixed(1)} ${link.y2.toFixed(
          1
        )}] /Border [0 0 0] /A << /Type /Action /S /URI /URI (${escapePdfUriLiteral(
          link.uri
        )}) >> >>`
      );
      annotIds.push(annotId);
    }

    const annotsEntry =
      annotIds.length > 0
        ? `/Annots [${annotIds.map((id) => `${id} 0 R`).join(" ")}]`
        : "";

    const pageId = pushObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R ${annotsEntry} >>`
    );
    pageIds.push(pageId);
  }

  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds
    .map((id) => `${id} 0 R`)
    .join(" ")}] /Count ${pageIds.length} >>`;

  let pdfAscii = "%PDF-1.4\n%TucTour\n";
  const offsets: number[] = [0];

  for (let i = 0; i < objects.length; i += 1) {
    offsets.push(pdfAscii.length);
    pdfAscii += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefStart = pdfAscii.length;
  pdfAscii += `xref\n0 ${objects.length + 1}\n`;
  pdfAscii += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i += 1) {
    pdfAscii += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }

  pdfAscii += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const bytes = new Uint8Array(pdfAscii.length);
  for (let i = 0; i < pdfAscii.length; i += 1) {
    bytes[i] = pdfAscii.charCodeAt(i) & 0xff;
  }
  return bytes;
}

export function downloadViajometroItineraryPdf(input: ViajometroPdfInput): {
  filename: string;
  byteSize: number;
} {
  const bytes = generateViajometroItineraryPdfBytes(input);
  const safeSlug = input.city.slug.replace(/[^a-z0-9-]/gi, "-");
  const filename = `cronograma-tuctour-${safeSlug}-${input.checkInIso}.pdf`;

  const bufferCopy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(bufferCopy).set(bytes);
  const blob = new Blob([bufferCopy], { type: "application/pdf" });
  const blobUrl = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 5000);

  return { filename, byteSize: bytes.byteLength };
}

export function buildPrivateWhatsAppShareUrl(input: ViajometroPdfInput): string {
  const monthLabel = `${MONTH_NAMES_FULL[input.selectedMonth]} de ${input.selectedYear}`;
  const periodLabel = `${formatIsoToBr(input.checkInIso)} a ${formatIsoToBr(
    input.checkOutIso
  )}`;

  const lines = [
    `*Meu Cronograma TucTour - ${input.city.name} (${input.city.state})*`,
    `Viajante: ${input.travelerName}`,
    `Datas (${input.daysCount} dias / ${input.nightsCount} noites): ${periodLabel} (${monthLabel})`,
    `Nota do Viajometro: ${input.tripScore}/100 (${input.tierLabel})`,
    `Clima esperado: ${input.tempMinC}°C a ${input.tempMaxC}°C · chuva ~${input.rainfallMm}mm`,
    `Dica local: ${input.tideOrBiomeSummary}`,
    `Estimativa total (${input.budget.travelersCount}x · ${input.budgetTierLabel}): ~R$ ${input.budget.totalBRL.toLocaleString(
      "pt-BR"
    )}`,
    ``,
    `Ver hoteis no Booking com datas:`,
    input.links.bookingMainUrl,
    ``,
    `Reabrir simulador no Viajometro:`,
    input.links.cityPageUrl,
  ];

  return `https://api.whatsapp.com/send?text=${encodeURIComponent(lines.join("\n"))}`;
}
