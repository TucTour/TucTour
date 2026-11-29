'use client';

import { Sparkles } from 'lucide-react';
import { formatarMoedaBRL, buildWhatsAppHandoffUrl } from '@/lib/pricing-engine';
import { formatarDataPasseioLegivel, limitesDoMesViagem, ROTULOS_PERFIL } from '@/lib/city-hub-helpers';
import { useCityHub } from './city-hub-context';
import { DataPasseioRoteiro } from './data-passeio-roteiro';

export function DecoyBundleSimulator() {
  const {
    city,
    selectedTourIds,
    toggleTour,
    pricing,
    restaurarPacoteCampeao,
    selectedMonth,
    selectedPodId,
    activeProfile,
    channel,
    tourDatesById,
    setTourDate,
  } = useCityHub();

  const pod = city.hotelPickupPods.find((p) => p.podId === selectedPodId);
  const mes = city.climatologicalNormals60YearsINMET.find((m) => m.month === selectedMonth);
  const { minIso, maxIso } = limitesDoMesViagem(selectedMonth);
  const toursSel = selectedTourIds
    .map((id) => city.toursCatalog.find((t) => t.id === id))
    .filter(Boolean);

  const quartoId = pricing.suggestedFourthTourId;
  const quartoTour = quartoId ? city.toursCatalog.find((t) => t.id === quartoId) : null;

  const agendamentos = toursSel.map((t) => {
    const iso = tourDatesById[t!.id] ?? '';
    return {
      title: t!.shortTitle,
      dateIso: iso,
      dateLabel: iso ? formatarDataPasseioLegivel(iso) : 'Data a combinar',
    };
  });

  const degrauLabel =
    pricing.degrau === 1 ? 'Avulso' : pricing.degrau === 2 ? 'Combo (1º desconto)' : 'Passaporte VIP (2º desconto)';

  const waUrl = buildWhatsAppHandoffUrl({
    cityName: city.cityName,
    monthLabel: mes?.monthName ?? '',
    podLabel: pod?.zoneName ?? '',
    profileLabel: ROTULOS_PERFIL[activeProfile],
    tourTitles: toursSel.map((t) => t!.shortTitle),
    agendamentos,
    activeTotal: pricing.activeTotal,
    degrauLabel,
    totalVip: pricing.vipPassportTotal,
    channel,
  });

  return (
    <section id="simulador" className="scroll-mt-20 bg-white py-16 md:py-24" aria-labelledby="simulador-titulo">
      <div className="mx-auto max-w-6xl px-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#C9A227]">
          Escada de duplo desconto · {channel === 'BIO' ? 'Canal Link da Bio' : 'Canal Portal'}
        </p>
        <h2 id="simulador-titulo" className="mt-2 text-2xl font-bold tracking-tight text-[#0A192F] md:text-3xl">
          Simulador do seu roteiro em {city.cityName}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 md:text-base">
          Já pré-montamos o roteiro campeão para você comparar o desconto na prática. Ajuste as datas de cada dia ou
          troque passeios no{' '}
          <a href="#catalogo-passeios" className="font-semibold text-[#0A192F] underline decoration-[#C9A227] underline-offset-4">
            catálogo acima
          </a>
          .
        </p>

        <h3 className="mt-6 block text-sm font-medium text-slate-600">
          Calendário: <strong className="text-[#0A192F]">{mes?.monthName}</strong> (datas sugeridas em sequência)
        </h3>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgb(10,25,47,0.06)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-bold text-[#0A192F]">Seu roteiro dia a dia</h3>
              <button
                type="button"
                onClick={restaurarPacoteCampeao}
                className="min-h-11 text-sm font-semibold text-[#C9A227] underline-offset-2 hover:underline"
              >
                Restaurar Pacote Campeão 4 Dias
              </button>
            </div>

            <ol className="mt-5 space-y-4">
              {toursSel.map((t, i) => (
                <li key={t!.id} className="rounded-xl border border-slate-200/70 bg-[#F8FAFC] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-[#0A192F]">
                      <span className="tabular-nums font-bold text-[#059669]">Dia {i + 1}</span>
                      <span className="mx-2 text-slate-300" aria-hidden>
                        ·
                      </span>
                      {t!.shortTitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleTour(t!.id)}
                      className="min-h-9 shrink-0 px-2 text-xs font-medium text-slate-500 hover:text-red-600"
                    >
                      Remover
                    </button>
                  </div>
                  <div className="mt-3">
                    <DataPasseioRoteiro
                      valorIso={tourDatesById[t!.id] ?? ''}
                      minIso={minIso}
                      maxIso={maxIso}
                      aoMudar={(iso) => setTourDate(t!.id, iso)}
                      rotulo={`Dia ${i + 1} do roteiro`}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {t!.durationHours}h · saída confirmada pelo guia conforme clima e maré
                  </p>
                </li>
              ))}
            </ol>

            {toursSel.length === 0 ? (
              <p className="mt-6 text-sm text-slate-600">
                Nenhum passeio selecionado. Volte ao{' '}
                <a href="#catalogo-passeios" className="font-semibold text-[#0A192F] underline-offset-2 hover:underline">
                  catálogo
                </a>{' '}
                e inclua ao menos um passeio.
              </p>
            ) : null}

            <div className="mt-8">
              <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
                <span>Progresso do duplo desconto</span>
                <span className="tabular-nums text-[#0A192F]">{Math.min(4, pricing.selectedCount)}/4 dias</span>
              </div>
              <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-[#C9A227] transition-all duration-300"
                  style={{ width: `${Math.min(100, (pricing.selectedCount / 4) * 100)}%` }}
                />
              </div>
              <p className="mt-2 text-sm text-slate-600">
                1 passeio (Avulso) → 2–3 passeios (Combo) → 4+ (Passaporte VIP). Agora:{' '}
                <strong className="text-[#0A192F]">{degrauLabel}</strong>
              </p>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[#C9A227]/60 bg-white p-5 shadow-[0_12px_36px_rgb(10,25,47,0.08)] sm:p-6">
            {pricing.selectedCount === 3 && pricing.marginalCostToUnlockVip != null && quartoTour ? (
              <div className="mb-6 rounded-2xl border border-[#C9A227]/60 bg-gradient-to-r from-[#C9A227]/15 via-[#FFFCF4] to-amber-50 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#C9A227]">
                  <Sparkles className="size-4" aria-hidden />
                  Destrave o Passaporte VIP agora
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0A192F]">
                  Falta apenas 1 passeio para liberar o 2º desconto em todo o seu pacote:
                </p>
                <button
                  type="button"
                  onClick={() => toggleTour(quartoTour.id)}
                  className="mt-3 min-h-12 w-full rounded-xl bg-[#C9A227] px-4 py-2 text-sm font-bold text-[#0A192F] shadow-sm transition-all hover:bg-[#D4AF37]"
                >
                  + Adicionar {quartoTour.shortTitle} por apenas +{formatarMoedaBRL(pricing.marginalCostToUnlockVip)}
                </button>
              </div>
            ) : null}

            <ul className="space-y-2.5 text-sm tabular-nums text-slate-600">
              <li className="flex justify-between">
                <span>Agências tradicionais (referência)</span>
                <span className="line-through">{formatarMoedaBRL(pricing.agencyTotal)}</span>
              </li>
              <li className="flex justify-between">
                <span>Avulso (sem desconto)</span>
                <span className={pricing.degrau >= 2 ? 'line-through' : 'font-semibold text-[#0A192F]'}>
                  {formatarMoedaBRL(pricing.standaloneAvulsoTotal)}
                </span>
              </li>
              <li className="flex justify-between">
                <span>Combo (1º desconto)</span>
                <span
                  className={
                    pricing.degrau >= 3
                      ? 'line-through'
                      : pricing.degrau === 2
                        ? 'font-semibold text-[#0A192F]'
                        : ''
                  }
                >
                  {formatarMoedaBRL(pricing.comboPartialTotal)}
                </span>
              </li>
            </ul>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="text-3xl font-bold tabular-nums text-[#0A192F]">{formatarMoedaBRL(pricing.activeTotal)}</p>
              <p className="mt-1 text-sm text-slate-500">
                Total ativo ({degrauLabel}) — casal{' '}
                {channel === 'BIO' ? '· vantagem Link da Bio aplicada' : '· Portal'}
              </p>
            </div>

            {agendamentos.length > 0 ? (
              <ul className="mt-4 space-y-1.5 rounded-xl bg-[#F8FAFC] px-3.5 py-3 text-xs text-slate-600">
                {agendamentos.map((a) => (
                  <li key={`${a.title}-${a.dateIso}`}>
                    <span className="font-semibold text-[#0A192F]">{a.dateLabel}</span> — {a.title}
                  </li>
                ))}
              </ul>
            ) : null}

            {pricing.savingsVsAvulso > 0 ? (
              <p className="mt-4 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold tabular-nums text-[#059669]">
                Você economiza {formatarMoedaBRL(pricing.savingsVsAvulso)} vs. Avulso e{' '}
                {formatarMoedaBRL(pricing.savingsVsAgency)} vs. Agências
              </p>
            ) : null}

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex min-h-12 w-full items-center justify-center rounded-xl bg-[#0A192F] px-4 text-center text-sm font-bold text-white shadow-md shadow-[#0A192F]/20 transition-all hover:bg-[#112240]"
            >
              Garantir Roteiro com Guia Credenciado
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
