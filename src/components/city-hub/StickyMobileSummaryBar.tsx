'use client';

import { formatarMoedaBRL } from '@/lib/pricing-engine';
import { useCityHub } from './city-hub-context';

export function StickyMobileSummaryBar() {
  const { pricing } = useCityHub();

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0A192F]/95 px-4 py-3 text-white shadow-[0_-8px_24px_rgba(10,25,47,0.28)] backdrop-blur-md md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-white/75">
              <span className="font-semibold tabular-nums text-white">{pricing.selectedCount}</span>{' '}
              {pricing.selectedCount === 1 ? 'passeio' : 'passeios'}
            </p>
            <p className="text-lg font-bold leading-tight tabular-nums">{formatarMoedaBRL(pricing.activeTotal)}</p>
            {pricing.savingsVsAvulso > 0 ? (
              <p className="text-xs font-medium tabular-nums text-emerald-300">
                Economia {formatarMoedaBRL(pricing.savingsVsAvulso)}
              </p>
            ) : null}
          </div>
          <a
            href="#simulador"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#C9A227] px-5 text-sm font-bold text-[#0A192F] shadow-sm transition-colors hover:bg-[#D4AF37]"
          >
            Ver Pacote
          </a>
        </div>
      </div>
      <div className="h-24 md:hidden" aria-hidden />
    </>
  );
}
