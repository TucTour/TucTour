'use client';

import { useId, useRef } from 'react';
import { CalendarDays } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatarDataPasseioLegivel } from '@/lib/city-hub-helpers';

type Props = {
  valorIso: string;
  minIso: string;
  maxIso: string;
  aoMudar: (iso: string) => void;
  rotulo?: string;
  className?: string;
};

function abrirCalendarioNativo(input: HTMLInputElement | null) {
  if (!input) return;
  input.focus({ preventScroll: true });
  if (typeof input.showPicker === 'function') {
    try {
      input.showPicker();
    } catch {
      input.click();
    }
    return;
  }
  input.click();
}

export function DataPasseioRoteiro({ valorIso, minIso, maxIso, aoMudar, rotulo = 'Data do passeio', className }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const idCampo = useId();
  const texto = valorIso ? formatarDataPasseioLegivel(valorIso) : 'Escolher data';

  return (
    <div className={cn('relative w-full', className)}>
      <label
        htmlFor={idCampo}
        className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left transition-all duration-300 hover:border-[#00C3A5]/50 hover:shadow-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#00C3A5]/35"
      >
        <CalendarDays className="size-4 shrink-0 text-[#00C3A5]" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500">{rotulo}</span>
          <span className="block truncate text-sm font-medium text-[#0F2C59]" suppressHydrationWarning>
            {texto}
          </span>
        </span>
        <input
          ref={inputRef}
          id={idCampo}
          type="date"
          value={valorIso}
          min={minIso}
          max={maxIso}
          onChange={(e) => aoMudar(e.target.value)}
          onClick={(e) => abrirCalendarioNativo(e.currentTarget)}
          className="seletor-data-passeios-input absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
          aria-label={rotulo}
        />
      </label>
    </div>
  );
}