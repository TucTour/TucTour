'use client';

import { useState } from 'react';
import type { MonthlyClimateNorm } from '@/data/cities/types';
import {
  CalendarDays,
  ChevronDown,
  CloudRain,
  Compass,
  Shield,
  Sparkles,
  Sun,
  TrendingDown,
  Umbrella,
  Waves,
} from 'lucide-react';
import { useCityHub } from './city-hub-context';
import { cn } from '@/lib/utils';
import { rotuloTemporada } from '@/lib/city-hub-helpers';
import { formatarMoedaBRL } from '@/lib/pricing-engine';

const ALTURA_GRAFICO_PX = 96;

export function PlanejadorViajometroIntegrado() {
  const { city, selectedMonth, setSelectedMonth, viajometro, pricing, setActiveProfile } = useCityHub();
  // Gráfico de 12 meses visível por padrão para decisão visual imediata.
  const [mostrarGrafico, setMostrarGrafico] = useState(true);
  const meses = city.climatologicalNormals60YearsINMET;
  const mesAtivo = meses.find((m) => m.month === selectedMonth) ?? meses[0];
  const maxChuva = Math.max(1, ...meses.map((m) => m.precipitationMm));
  const condicaoPct = viajometro.todosMeses.find((m) => m.month === selectedMonth)?.primaryConditionPct ?? 0;
  // Escudo Climático entra em destaque em meses de maior chuva ou baixa temporada — sempre em tom construtivo.
  const mostrarEscudo = condicaoPct < 65 || mesAtivo.seasonTier === 'BAIXA';

  const atalhos = [
    { label: 'Melhor Clima', month: viajometro.atalhoMelhorClima, Icon: Sun },
    { label: 'Melhor Custo-Benefício', month: viajometro.atalhoMelhorCustoBeneficio, Icon: Sparkles },
    { label: 'Menor Tarifa', month: viajometro.atalhoMenorTarifa, Icon: TrendingDown },
  ] as const;

  const rotuloRoteiro = `Roteiro (${pricing.selectedCount} ${pricing.selectedCount === 1 ? 'passeio' : 'passeios'})`;

  return (
    <section id="viajometro" className="scroll-mt-24" aria-labelledby="planejador-titulo">
      <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_20px_50px_-20px_rgba(10,25,47,0.14)]">
        <div className="border-b border-slate-100 bg-gradient-to-r from-[#F8FAFC] via-white to-[#FFFCF4] px-5 py-5 md:px-8 md:py-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex gap-3.5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#0A192F] text-[#C9A227] shadow-md shadow-[#0A192F]/20">
                <Compass className="size-6" aria-hidden />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#059669]">Viajômetro · {city.cityName}</p>
                <h2 id="planejador-titulo" className="text-xl font-semibold text-[#0A192F] md:text-2xl">
                  Quando você vai viajar?
                </h2>
                <p className="mt-1 max-w-xl text-sm text-slate-600">{viajometro.subtitle}</p>
              </div>
            </div>

            <div
              className="flex w-full shrink-0 items-center gap-3 rounded-2xl border border-[#C9A227]/45 bg-[#FFFCF4] px-4 py-3 sm:w-[260px]"
              aria-live="polite"
            >
              <Sparkles className="size-7 shrink-0 text-[#C9A227]" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Índice do mês</p>
                <p className="tabular-nums text-2xl font-bold leading-none text-[#0A192F]">
                  {viajometro.index0to100}
                  <span className="text-xs font-medium text-slate-400">/100</span>
                </p>
                <p className="mt-1 truncate text-xs font-semibold text-[#C9A227]" title={viajometro.selo}>
                  {viajometro.selo}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Atalhos rápidos do Viajômetro">
            {atalhos.map(({ label, month, Icon }) => {
              const ativo = selectedMonth === month;
              const mesAbrev = meses.find((m) => m.month === month)?.monthName.slice(0, 3) ?? '';
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setSelectedMonth(month)}
                  className={cn(
                    'group inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-all duration-300 ease-out',
                    ativo
                      ? 'border-[#C9A227] bg-[#0A192F] text-white shadow-sm'
                      : 'border-slate-200 bg-white text-[#0A192F] shadow-sm hover:-translate-y-0.5 hover:border-[#C9A227]/60',
                  )}
                >
                  <Icon
                    className={cn(
                      'size-4 transition-transform duration-300 group-hover:scale-110',
                      ativo ? 'text-[#C9A227]' : 'text-[#C9A227]',
                    )}
                    aria-hidden
                  />
                  <span>{label}</span>
                  <span className={cn('text-xs font-normal', ativo ? 'text-white/75' : 'text-slate-500')}>
                    ({mesAbrev})
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className="mt-3 flex gap-2 overflow-x-auto px-1 py-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label="Selecionar mês da viagem"
          >
            {meses.map((m) => (
              <button
                key={m.month}
                type="button"
                onClick={() => setSelectedMonth(m.month)}
                className={cn(
                  'min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold tabular-nums transition-all duration-300 ease-out',
                  selectedMonth === m.month
                    ? '-translate-y-0.5 bg-[#0A192F] text-white shadow-md shadow-[#0A192F]/25 ring-2 ring-[#C9A227]/70'
                    : 'bg-slate-100 text-[#0A192F] hover:-translate-y-0.5 hover:bg-slate-200/90',
                )}
                aria-pressed={selectedMonth === m.month}
              >
                {m.monthName.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>

        <div className="px-5 py-5 md:px-8 md:py-6">
          {/* 3 KPIs climáticos + resumo financeiro dinâmico */}
          <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 md:p-5" aria-label="Resumo do mês escolhido">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#0A192F]">
              <CalendarDays className="size-4 text-[#059669]" aria-hidden />
              {mesAtivo.monthName} em {city.cityName}
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <ResumoItem icon={Waves} rotulo={viajometro.primaryConditionLabel} valor={`${condicaoPct}%`} />
              <ResumoItem icon={CloudRain} rotulo="Chuva média (estimativa)" valor={`${mesAtivo.precipitationMm} mm`} />
              <ResumoItem
                icon={Sun}
                rotulo="Faixa tarifária"
                valor={rotuloTemporada(mesAtivo.seasonTier, mesAtivo.seasonalMultiplier)}
              />
              <ResumoItem
                icon={Umbrella}
                rotulo={rotuloRoteiro}
                valor={formatarMoedaBRL(pricing.activeTotal)}
                destaque
              />
            </div>
            {mesAtivo.weatherAlertCopy ? (
              <p className="mt-3 text-xs leading-relaxed text-slate-600">{mesAtivo.weatherAlertCopy}</p>
            ) : null}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMostrarGrafico((v) => !v)}
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#0A192F] underline-offset-4 transition-colors hover:text-[#C9A227] hover:underline"
              aria-expanded={mostrarGrafico}
            >
              <ChevronDown
                className={cn('size-4 transition-transform duration-300', mostrarGrafico && 'rotate-180')}
                aria-hidden
              />
              {mostrarGrafico ? 'Ocultar gráfico dos 12 meses' : 'Ver gráfico de chuva e índice mês a mês'}
            </button>
            <p className="text-xs text-slate-500 tabular-nums">
              Multiplicador sazonal: <strong className="text-[#0A192F]">{pricing.effectiveMultiplier.toFixed(2)}×</strong>{' '}
              (teto justo 1,45×)
            </p>
          </div>

          {mostrarGrafico ? (
            <div className="mt-3 rounded-2xl border border-slate-200/70 bg-slate-50/80 p-3.5 md:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>Número acima = nota do Viajômetro · barra = volume médio de chuva (clique no mês)</span>
                <span className="inline-flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2 w-5 rounded-full bg-slate-300" /> outros
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2 w-5 rounded-full bg-[#C9A227]" /> selecionado
                  </span>
                </span>
              </div>
              <GraficoMesesClaro
                meses={meses}
                maxChuva={maxChuva}
                selectedMonth={selectedMonth}
                indices={viajometro.todosMeses}
                onSelect={setSelectedMonth}
              />
              <p className="mt-3 text-center text-[11px] text-slate-400">{viajometro.sourceCitation}</p>
            </div>
          ) : null}

          {mostrarEscudo ? (
            <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-[#D97706]/30 bg-amber-50/90 p-4 md:flex-row md:items-center md:justify-between">
              <div className="flex gap-3">
                <Shield className="mt-0.5 size-5 shrink-0 text-[#D97706]" aria-hidden />
                <div>
                  <p className="text-sm font-bold text-[#0A192F]">Escudo Climático ativo em {mesAtivo.monthName}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    Mês de tarifa mais leve e ótimo para aproveitar com planejamento inteligente: às{' '}
                    <strong>19h da véspera</strong>, seu guia confirma a previsão real e faz a{' '}
                    <strong>troca automática para o Plano B equivalente</strong> se o tempo virar — você nunca perde o
                    dia de passeio.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveProfile('DIA_CHUVA');
                  document.getElementById('catalogo-passeios')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="min-h-11 shrink-0 rounded-xl bg-[#0A192F] px-5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#112240] active:translate-y-0"
              >
                Filtrar passeios à prova de chuva
              </button>
            </div>
          ) : null}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href="#simulador"
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0A192F] px-6 text-sm font-bold text-white shadow-md shadow-[#0A192F]/20 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#112240] active:translate-y-0"
            >
              Ver meu pacote e simular desconto
            </a>
            <a
              href="#catalogo-passeios"
              className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl border border-[#C9A227]/60 bg-[#FFFCF4] px-6 text-sm font-semibold text-[#0A192F] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]"
            >
              Explorar catálogo de passeios
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function ResumoItem({
  icon: Icon,
  rotulo,
  valor,
  destaque,
}: {
  icon: typeof Sun;
  rotulo: string;
  valor: string;
  destaque?: boolean;
}) {
  return (
    <div className="flex gap-2.5 rounded-xl bg-white p-3 ring-1 ring-slate-200/70">
      <Icon className={cn('mt-0.5 size-4 shrink-0', destaque ? 'text-[#C9A227]' : 'text-[#059669]')} aria-hidden />
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-slate-500">{rotulo}</p>
        <p className={cn('text-sm font-bold tabular-nums', destaque ? 'text-[#0A192F]' : 'text-[#0A192F]')}>
          {valor}
        </p>
      </div>
    </div>
  );
}

function GraficoMesesClaro({
  meses,
  maxChuva,
  selectedMonth,
  indices,
  onSelect,
}: {
  meses: MonthlyClimateNorm[];
  maxChuva: number;
  selectedMonth: number;
  indices: { month: number; index0to100: number }[];
  onSelect: (m: number) => void;
}) {
  return (
    <div className="flex items-end justify-between gap-0.5 sm:gap-1.5" style={{ minHeight: ALTURA_GRAFICO_PX + 48 }}>
      {meses.map((m) => {
        const idx = indices.find((x) => x.month === m.month)?.index0to100 ?? 0;
        const barPx = Math.max(8, Math.round((m.precipitationMm / maxChuva) * ALTURA_GRAFICO_PX));
        const ativo = m.month === selectedMonth;
        return (
          <button
            key={m.month}
            type="button"
            onClick={() => onSelect(m.month)}
            className="group flex min-h-11 min-w-0 flex-1 flex-col items-center justify-end gap-1"
            style={{ height: ALTURA_GRAFICO_PX + 48 }}
            aria-pressed={ativo}
            aria-label={`${m.monthName}: índice ${idx} de 100, chuva média ${m.precipitationMm} mm`}
          >
            <span
              className={cn(
                'tabular-nums text-[10px] font-bold leading-none md:text-xs',
                ativo ? 'text-[#0A192F]' : 'text-slate-400 group-hover:text-slate-600',
              )}
            >
              {idx}
            </span>
            <span
              className={cn(
                'w-full max-w-[2.5rem] rounded-t-lg transition-all duration-300 ease-out',
                ativo
                  ? 'bg-[#C9A227] shadow-md shadow-[#C9A227]/30'
                  : 'bg-slate-300/80 group-hover:bg-[#0A192F]/35',
              )}
              style={{ height: barPx }}
            />
            <span
              className={cn(
                'text-[10px] tabular-nums md:text-xs',
                ativo ? 'font-bold text-[#0A192F]' : 'text-slate-500',
              )}
            >
              {m.monthName.slice(0, 3)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
