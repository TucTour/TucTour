'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useCityHub } from './city-hub-context';
import { extrairPerguntasFaq } from '@/lib/city-hub-helpers';
import { cn } from '@/lib/utils';

export function DynamicFaqSection() {
  const { city } = useCityHub();
  const faqs = extrairPerguntasFaq(city, 8);
  const [aberto, setAberto] = useState<number | null>(0);

  return (
    <section className="py-16 md:py-20" aria-labelledby="faq-titulo">
      <div className="mx-auto max-w-3xl px-4">
        <h2 id="faq-titulo" className="text-2xl font-bold tracking-tight text-[#0A192F] md:text-3xl">
          Perguntas frequentes
        </h2>
        <ul className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_rgb(10,25,47,0.06)]">
          {faqs.map((item, i) => (
            <li key={item.pergunta}>
              <button
                type="button"
                className="flex min-h-11 w-full items-center justify-between gap-4 px-5 py-4 text-left"
                aria-expanded={aberto === i}
                onClick={() => setAberto((v) => (v === i ? null : i))}
              >
                <span className="font-medium text-[#0A192F]">{item.pergunta}</span>
                <ChevronDown
                  className={cn('size-5 shrink-0 text-slate-400 transition-transform duration-300', aberto === i && 'rotate-180')}
                />
              </button>
              {aberto === i ? <p className="px-5 pb-4 text-sm text-slate-600">{item.resposta}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}