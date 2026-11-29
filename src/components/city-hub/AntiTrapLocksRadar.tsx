'use client';

import { useState } from 'react';
import { AlertTriangle, ChevronRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useCityHub } from './city-hub-context';
import {
  filtrarEventosPicoNoMes,
  limparSiglasInternasParaTurista,
  selecionarLocksCriticos,
} from '@/lib/city-hub-helpers';

export function AntiTrapLocksRadar() {
  const { city, selectedMonth } = useCityHub();
  const [expandido, setExpandido] = useState(false);
  const locks = city.mandatoryClosuresAndLocks;
  const criticos = selecionarLocksCriticos(locks, 3);
  const visiveis = expandido ? locks : criticos;
  const mesNome = city.climatologicalNormals60YearsINMET.find((m) => m.month === selectedMonth)?.monthName ?? '';
  const surgesNoMes = filtrarEventosPicoNoMes(city, selectedMonth);

  return (
    <section
      id="cuidados-locais"
      className="border-y border-slate-200/80 bg-white py-12 md:py-16"
      aria-labelledby="alertas-operacionais"
    >
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#059669]">
              <ShieldCheck className="size-4" aria-hidden />
              Cuidados locais · Inteligência do destino
            </p>
            <h2 id="alertas-operacionais" className="mt-2 text-2xl font-bold tracking-tight text-[#0A192F] md:text-3xl">
              O que quase ninguém avisa antes de ir para {city.cityName}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 md:text-base">
              Regras de trânsito, fechamentos em dias específicos e janelas de horário já entram no planejamento do seu
              guia — você só embarca sem cair em filas ou portas fechadas.
            </p>
          </div>
          <a
            href="#simulador"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-sm font-semibold text-[#0A192F] transition-colors hover:border-[#C9A227]"
          >
            Ver roteiro protegido
            <ChevronRight className="size-4" aria-hidden />
          </a>
        </div>

        {surgesNoMes.length > 0 ? (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#C9A227]/40 bg-[#FFFCF4] px-4 py-3.5 text-sm text-[#0A192F]">
            <Sparkles className="mt-0.5 size-5 shrink-0 text-[#C9A227]" aria-hidden />
            <div>
              <p className="font-semibold">
                Alta procura em {mesNome} ({surgesNoMes.map((e) => e.name).join(' · ')}) — com teto justo garantido
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                Mesmo em feriados e eventos concorridos, nossa tabela trava qualquer ajuste no teto máximo de{' '}
                <strong className="tabular-nums text-[#0A192F]">1,45×</strong> — protegendo você contra preços
                abusivos de última hora.
              </p>
            </div>
          </div>
        ) : null}

        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {visiveis.map((lock) => (
            <li
              key={lock.lockId}
              className="flex flex-col rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-5 transition-colors hover:border-[#C9A227]/50"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#D97706]" aria-hidden />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold leading-snug text-[#0A192F]">
                    {limparSiglasInternasParaTurista(lock.title)}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#D97706]">{lock.scheduleRule}</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                {limparSiglasInternasParaTurista(lock.plannerInstruction)}
              </p>
            </li>
          ))}
        </ul>

        {locks.length > 3 ? (
          <div className="mt-5">
            <button
              type="button"
              onClick={() => setExpandido((v) => !v)}
              className="min-h-11 text-sm font-semibold text-[#0A192F] underline-offset-4 hover:text-[#C9A227] hover:underline"
            >
              {expandido ? 'Mostrar apenas os 3 cuidados principais' : `Ver todos os ${locks.length} cuidados locais`}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
