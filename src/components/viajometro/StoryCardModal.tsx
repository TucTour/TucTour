"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import type { MonthNumber, ViajometroCityModel } from "@/data/viajometro/types";
import { getBiomePresentation } from "@/lib/viajometro/biome-adapter";
import {
  CROWD_LABELS,
  MONTH_NAMES_FULL,
  PRICE_LABELS,
  getMonthRecord,
} from "@/lib/viajometro/city-adapter";
import { getPodiumBadgeMeta } from "@/lib/viajometro/daily-score-engine";
import { formatIsoToBr } from "@/lib/viajometro/affiliate-links";
import { BiomeIcon } from "./BiomeIcon";
import { ViajometroBrandMark } from "./ViajometroBrandMark";

interface StoryCardModalProps {
  open: boolean;
  onClose: () => void;
  city: ViajometroCityModel;
  selectedMonth: MonthNumber;
  selectedYear: number;
  checkInIso?: string | null;
  checkOutIso?: string | null;
  tripScore?: number;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function StoryCardModal({
  open,
  onClose,
  city,
  selectedMonth,
  selectedYear,
  checkInIso,
  checkOutIso,
  tripScore,
}: StoryCardModalProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  if (!open) return null;

  const biome = getBiomePresentation(city.biome);
  const record = getMonthRecord(city, selectedMonth);
  const effectiveScore = tripScore ?? record.baseScore;
  const podium = getPodiumBadgeMeta(effectiveScore);

  const checkInMonth = checkInIso ? Number(checkInIso.split("-")[1]) : null;
  const checkOutMonth = checkOutIso ? Number(checkOutIso.split("-")[1]) : null;
  const exactRangeMatchesSelectedMonth =
    Boolean(checkInIso) &&
    (checkInMonth === selectedMonth || checkOutMonth === selectedMonth);

  const periodLabel =
    exactRangeMatchesSelectedMonth && checkInIso
      ? checkOutIso
        ? `${formatIsoToBr(checkInIso)} a ${formatIsoToBr(checkOutIso)}`
        : formatIsoToBr(checkInIso)
      : `${MONTH_NAMES_FULL[selectedMonth]} de ${selectedYear}`;

  async function handleCopySummary() {
    const lines = [
      `Meu roteiro na TucTour | Viajômetro`,
      `Destino: ${city.name} (${city.state}) — ${biome.badgeLabel}`,
      `Período: ${periodLabel} · Classificação: ${podium.medal} Pódio ${podium.label} (${effectiveScore}/100)`,
      `Clima esperado: ${record.tempMinC}°C a ${record.tempMaxC}°C · chuva média ${record.rainfallMm}mm`,
      `${biome.metricLabel}: ${record.biomeConditionLabel}`,
      `Onde ficar: ${city.neighborhoods
        .slice(0, 2)
        .map((n) => n.name)
        .join(" ou ")}`,
    ];

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  function handleDownloadPng() {
    setDownloading(true);
    try {
      const rootStyles = getComputedStyle(document.documentElement);
      const cPrimary = rootStyles.getPropertyValue("--bv-primary").trim() || "#182230";
      const cAccent = rootStyles.getPropertyValue("--bv-accent").trim() || "#0f766e";
      const cSurface = rootStyles.getPropertyValue("--bv-surface").trim() || "#ffffff";
      const cBg = rootStyles.getPropertyValue("--bv-bg").trim() || "#f6f7f9";

      const ratingColor = podium.canvasColor;

      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Fundo principal (gradiente derivado das variáveis da marca)
      const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
      grad.addColorStop(0, cPrimary);
      grad.addColorStop(1, cAccent);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1920);

      // Cartão central limpo
      drawRoundedRect(ctx, 72, 120, 936, 1680, 56);
      ctx.fillStyle = cSurface;
      ctx.fill();

      // Cabeçalho do card com assinatura oficial TucTour | Viajômetro
      ctx.fillStyle = "#EA580C";
      ctx.font = "700 32px Georgia, 'Times New Roman', serif";
      ctx.fillText("TucTour  |  Viajômetro", 136, 220);

      // Selo do Bioma
      drawRoundedRect(ctx, 136, 258, 380, 62, 31);
      ctx.fillStyle = cBg;
      ctx.fill();
      ctx.fillStyle = cPrimary;
      ctx.font = "600 28px system-ui, -apple-system, sans-serif";
      ctx.fillText(biome.badgeLabel, 170, 299);

      // Nome da cidade
      ctx.fillStyle = cPrimary;
      ctx.font = "800 76px system-ui, -apple-system, sans-serif";
      ctx.fillText(city.name, 136, 420);

      ctx.fillStyle = cAccent;
      ctx.font = "600 36px system-ui, -apple-system, sans-serif";
      ctx.fillText(`${city.stateName} · ${periodLabel}`, 136, 480);

      // Faixa de veredito
      drawRoundedRect(ctx, 136, 540, 808, 126, 32);
      ctx.fillStyle = ratingColor;
      ctx.fill();
      ctx.fillStyle = cSurface;
      ctx.font = "800 38px system-ui, -apple-system, sans-serif";
      ctx.fillText(
        `${podium.medal} ${podium.label.toUpperCase()} · SCORE ${effectiveScore}/100`,
        180,
        602
      );
      ctx.font = "500 28px system-ui, -apple-system, sans-serif";
      ctx.fillText(podium.shortAction, 180, 642);

      // 3 Caixas de indicadores
      const metricBoxes = [
        {
          label: "CLIMA",
          value: `${record.tempMinC}°–${record.tempMaxC}°C`,
          sub: `${record.rainfallMm}mm chuva`,
        },
        {
          label: biome.metricLabel.toUpperCase(),
          value: record.biomeConditionLabel.split("·")[0].trim(),
          sub: record.biomeConditionLabel.split("·")[1]?.trim() || biome.shortLabel,
        },
        {
          label: "RITMO E CUSTO",
          value: PRICE_LABELS[record.priceLevel],
          sub: CROWD_LABELS[record.crowd],
        },
      ];

      metricBoxes.forEach((box, idx) => {
        const y = 710 + idx * 165;
        drawRoundedRect(ctx, 136, y, 808, 140, 28);
        ctx.fillStyle = cBg;
        ctx.fill();

        ctx.fillStyle = cAccent;
        ctx.font = "700 24px system-ui, -apple-system, sans-serif";
        ctx.fillText(box.label, 176, y + 48);

        ctx.fillStyle = cPrimary;
        ctx.font = "700 36px system-ui, -apple-system, sans-serif";
        ctx.fillText(box.value, 176, y + 96);

        ctx.fillStyle = cPrimary;
        ctx.globalAlpha = 0.72;
        ctx.font = "500 26px system-ui, -apple-system, sans-serif";
        ctx.fillText(box.sub, 560, y + 94);
        ctx.globalAlpha = 1;
      });

      // Resumo climático
      ctx.fillStyle = cPrimary;
      ctx.font = "700 30px system-ui, -apple-system, sans-serif";
      ctx.fillText("Resumo real para sua mala:", 136, 1265);

      ctx.font = "400 30px system-ui, -apple-system, sans-serif";
      const summaryLines = wrapCanvasText(ctx, record.summary, 800, 3);
      summaryLines.forEach((line, idx) => {
        ctx.fillText(line, 136, 1320 + idx * 44);
      });

      // Onde ficar + Experiências
      drawRoundedRect(ctx, 136, 1475, 808, 195, 28);
      ctx.fillStyle = cBg;
      ctx.fill();
      ctx.fillStyle = cPrimary;
      ctx.font = "700 28px system-ui, -apple-system, sans-serif";
      ctx.fillText("Onde ficar e o que fazer:", 174, 1528);

      ctx.font = "500 26px system-ui, -apple-system, sans-serif";
      const stays = city.neighborhoods
        .slice(0, 2)
        .map((n) => n.name)
        .join(" · ");
      const exp = city.experiences[0]?.title ?? "";
      ctx.fillText(`Bairros: ${stays}`, 174, 1578);
      ctx.fillText(
        `Destaque: ${exp.length > 42 ? `${exp.slice(0, 42)}...` : exp}`,
        174,
        1626
      );

      // Rodapé
      ctx.fillStyle = cPrimary;
      ctx.globalAlpha = 0.65;
      ctx.font = "600 24px system-ui, -apple-system, sans-serif";
      ctx.fillText(
        "Planejado com dados climatológicos reais na TucTour | Viajômetro",
        136,
        1742
      );
      ctx.globalAlpha = 1;

      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `roteiro-${city.slug}-${MONTH_NAMES_FULL[selectedMonth].toLowerCase()}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-card-title"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border bv-border-subtle bg-bv-surface p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-bv-accent">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Formato Stories (9:16)
            </p>
            <h3
              id="story-card-title"
              className="mt-1 text-lg font-bold text-bv-primary sm:text-xl"
            >
              Card do Meu Roteiro — {city.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar prévia do card"
            className="flex h-9 w-9 items-center justify-center rounded-xl border bv-border-subtle text-bv-primary transition-colors hover:bg-bv-bg"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid items-start gap-6 md:grid-cols-[240px_1fr]">
          {/* Prévia fiel 9:16 */}
          <div className="mx-auto w-full max-w-[252px]">
            <div
              className="flex aspect-[9/16] flex-col justify-between rounded-[28px] p-3 shadow-lg"
              style={{
                background:
                  "linear-gradient(155deg, var(--bv-primary) 0%, var(--bv-accent) 100%)",
              }}
            >
              <div className="flex h-full flex-col justify-between gap-2 overflow-hidden rounded-[20px] bg-bv-surface p-3.5 text-bv-primary">
                <div>
                  <div className="flex items-center justify-between gap-1 border-b bv-border-subtle pb-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/viajometro/logo-tuctour-horizontal.png"
                      alt="TucTour"
                      className="h-5 w-auto object-contain"
                    />
                    <ViajometroBrandMark size="sm" variant="light" />
                  </div>
                  <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-bv-bg px-2 py-0.5 text-[9px] font-semibold">
                    <BiomeIcon iconName={biome.iconName} className="h-2.5 w-2.5 text-bv-accent" />
                    {biome.badgeLabel}
                  </span>
                  <h4 className="mt-1.5 text-base leading-tight font-extrabold">
                    {city.name}
                  </h4>
                  <p className="text-[10px] font-semibold text-bv-accent">
                    {city.state} · {periodLabel}
                  </p>

                  <div className={`mt-2 rounded-xl px-2.5 py-1.5 ${podium.badgeClass}`}>
                    <p className="text-[10px] font-extrabold uppercase">
                      {podium.medal} {podium.label} · Score {effectiveScore}/100
                    </p>
                    <p className="text-[9px] opacity-90">{podium.shortAction}</p>
                  </div>

                  <div className="mt-2 space-y-1 text-[10px] leading-snug">
                    <div className="rounded-lg bg-bv-bg px-2 py-1">
                      <span className="font-bold">Clima: </span>
                      {record.tempMinC}°–{record.tempMaxC}°C · {record.rainfallMm}mm
                    </div>
                    <div className="rounded-lg bg-bv-bg px-2 py-1">
                      <span className="font-bold">{biome.metricLabel}: </span>
                      <span className="line-clamp-2">{record.biomeConditionLabel}</span>
                    </div>
                    <div className="rounded-lg bg-bv-bg px-2 py-1">
                      <span className="font-bold">Custo: </span>
                      {PRICE_LABELS[record.priceLevel]}
                    </div>
                  </div>
                </div>

                <div className="border-t bv-border-subtle pt-1.5">
                  <p className="truncate text-[9px] font-semibold bv-muted-text">
                    Onde ficar: {city.neighborhoods[0]?.name}
                  </p>
                  <p className="mt-0.5 text-[8px] bv-muted-text">
                    Dados climáticos reais · TucTour
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Ações */}
          <div className="flex flex-col justify-between space-y-4">
            <div className="rounded-2xl bg-bv-bg p-4 text-sm text-bv-primary">
              <p className="font-semibold">Pronto para postar ou mandar no grupo da viagem</p>
              <p className="mt-1.5 text-xs leading-relaxed bv-muted-text">
                A imagem é gerada na hora em alta definição (1080×1920px, proporção 9:16) já com o
                veredito climático de <strong>{periodLabel}</strong>, bioma e dicas principais de{" "}
                <strong>{city.name}</strong>.
              </p>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={downloading}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-bv-primary px-4 py-3 text-sm font-bold text-bv-surface transition-opacity hover:opacity-95 disabled:opacity-60"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {downloading
                  ? "Gerando imagem..."
                  : "Baixar imagem para Stories (PNG 9:16)"}
              </button>

              <button
                type="button"
                onClick={handleCopySummary}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border bv-border-subtle bg-bv-surface px-4 py-2.5 text-sm font-semibold text-bv-primary transition-colors hover:bg-bv-bg"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-bv-success" aria-hidden="true" />
                    Resumo copiado para colar no WhatsApp!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copiar resumo em texto
                  </>
                )}
              </button>
            </div>

            <p className="flex items-center gap-1.5 text-xs bv-muted-text">
              <Share2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Dica: envie no grupo da família ou dos amigos para decidir a data juntos.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
