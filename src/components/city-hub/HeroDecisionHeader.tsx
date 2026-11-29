'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BadgeCheck, ChevronLeft, ChevronRight, Palmtree, Pause, Play, Shield } from 'lucide-react';
import { useCityHub } from './city-hub-context';
import { obterGaleriaHeroCidade } from '@/lib/city-hub-helpers';
import { PlanejadorViajometroIntegrado } from './planejador-viajometro-integrado';
import { cn } from '@/lib/utils';

const INTERVALO_CARROSSEL_MS = 4800;

export function HeroDecisionHeader() {
  const { city, channel } = useCityHub();
  const slides = obterGaleriaHeroCidade(city.cityId, city.cityName);
  const [indiceAtivo, setIndiceAtivo] = useState(0);
  const [pausado, setPausado] = useState(false);

  const totalSlides = slides.length;
  const indiceSeguro = totalSlides > 0 ? indiceAtivo % totalSlides : 0;
  const slideAtual = slides[indiceSeguro];

  // Rotação automática suave das fotos editoriais do destino
  useEffect(() => {
    if (pausado || totalSlides <= 1) return;
    const timer = window.setInterval(() => {
      setIndiceAtivo((atual) => (atual + 1) % totalSlides);
    }, INTERVALO_CARROSSEL_MS);
    return () => window.clearInterval(timer);
  }, [pausado, totalSlides]);

  const irAnterior = () => setIndiceAtivo((atual) => (atual - 1 + totalSlides) % totalSlides);
  const irProximo = () => setIndiceAtivo((atual) => (atual + 1) % totalSlides);

  return (
    <header
      className="relative overflow-hidden bg-gradient-to-b from-[#FFFCF7] via-[#F8FAFC] to-[#F8FAFC] text-[#0A192F]"
      data-enter
    >
      <div
        className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-[#C9A227]/10 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-16 top-40 h-56 w-56 rounded-full bg-[#00C3A5]/10 blur-3xl"
        aria-hidden
      />

      <div className="mx-auto max-w-6xl px-4 pb-12 pt-8 md:pb-16 md:pt-12">
        <nav className="flex flex-wrap items-center gap-1 text-sm text-[#0A192F]/70" aria-label="Trilha">
          <Link href="/" className="transition-colors duration-300 hover:text-[#0A192F]">
            Início
          </Link>
          <ChevronRight className="size-4 opacity-50" aria-hidden />
          <span>Destinos</span>
          <ChevronRight className="size-4 opacity-50" aria-hidden />
          <span className="font-semibold text-[#0A192F]">
            {city.cityName} ({city.stateCode})
          </span>
        </nav>

        <div className="mt-7 grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6 lg:pr-4">
            <div className="mb-5 flex flex-wrap gap-2">
              <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#059669]/25 bg-white px-3.5 text-xs font-semibold text-[#0A192F] shadow-sm sm:text-sm">
                <BadgeCheck className="size-4 text-[#059669]" aria-hidden />
                Guias Cadastur
              </span>
              <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#C9A227]/35 bg-white px-3.5 text-xs font-semibold text-[#0A192F] shadow-sm sm:text-sm">
                <Shield className="size-4 text-[#C9A227]" aria-hidden />
                Escudo Climático 19h
              </span>
              {channel === 'BIO' ? (
                <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#C9A227] bg-[#FFFCF4] px-3.5 text-xs font-bold text-[#0A192F] shadow-sm">
                  Tarifa Link da Bio ativa
                </span>
              ) : null}
            </div>

            <h1 className="font-[family-name:var(--font-titulo)] text-3xl font-semibold leading-[1.12] tracking-tight text-[#0A192F] md:text-[2.65rem]">
              Passeios privativos em {city.cityName} — roteiro sob medida e preço transparente
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">
              Escolha o mês da viagem, descubra as melhores condições no Viajômetro e simule seu pacote com especialistas
              locais — sem paradas comissionadas.
            </p>
          </div>

          <div className="relative lg:col-span-6">
            <div
              className="group relative aspect-[5/4] w-full overflow-hidden rounded-3xl bg-[#0A192F] shadow-[0_24px_60px_-12px_rgba(10,25,47,0.22)] ring-1 ring-black/10"
              onMouseEnter={() => setPausado(true)}
              onMouseLeave={() => setPausado(false)}
              aria-roledescription="carrossel"
              aria-label={`Galeria de paisagens de ${city.cityName}`}
            >
              {slides.map((slide, i) => {
                const ativo = i === indiceSeguro;
                return (
                  <div
                    key={slide.src}
                    aria-hidden={!ativo}
                    className={cn(
                      'absolute inset-0 transition-opacity duration-1000 ease-out',
                      ativo ? 'z-10 opacity-100' : 'z-0 opacity-0',
                    )}
                  >
                    <Image
                      src={slide.src}
                      alt={slide.alt}
                      fill
                      priority={i === 0}
                      sizes="(max-width: 1024px) 100vw, 560px"
                      className={cn(
                        'object-cover transition-transform duration-[5000ms] ease-out motion-reduce:scale-100',
                        ativo ? 'scale-[1.06]' : 'scale-100',
                      )}
                    />
                  </div>
                );
              })}

              {/* Degradês suaves no topo e base para leitura nítida dos controles e da legenda */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 z-20 h-20 bg-gradient-to-b from-[#0A192F]/50 via-[#0A192F]/15 to-transparent"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-36 bg-gradient-to-t from-[#0A192F]/80 via-[#0A192F]/35 to-transparent"
                aria-hidden
              />

              {/* Barras de navegação editorial estilo revista no topo */}
              {totalSlides > 1 ? (
                <div className="absolute inset-x-4 top-4 z-30 flex items-center gap-2">
                  <div className="flex flex-1 gap-1.5" role="tablist" aria-label="Escolher foto da galeria">
                    {slides.map((slide, i) => {
                      const ativo = i === indiceSeguro;
                      return (
                        <button
                          key={slide.src}
                          type="button"
                          role="tab"
                          aria-selected={ativo}
                          aria-label={`Ver foto ${i + 1}: ${slide.tag}`}
                          onClick={() => setIndiceAtivo(i)}
                          className="group/bar flex h-6 flex-1 items-center py-2"
                        >
                          <span
                            className={cn(
                              'block h-1 w-full rounded-full transition-all duration-500',
                              ativo ? 'bg-[#C9A227]' : 'bg-white/40 group-hover/bar:bg-white/75',
                            )}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={irAnterior}
                      aria-label="Foto anterior"
                      className="inline-flex size-8 items-center justify-center rounded-full bg-[#0A192F]/45 text-white backdrop-blur-md transition-colors hover:bg-[#0A192F]/75"
                    >
                      <ChevronLeft className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={irProximo}
                      aria-label="Próxima foto"
                      className="inline-flex size-8 items-center justify-center rounded-full bg-[#0A192F]/45 text-white backdrop-blur-md transition-colors hover:bg-[#0A192F]/75"
                    >
                      <ChevronRight className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPausado((v) => !v)}
                      aria-label={pausado ? 'Retomar passagem automática das fotos' : 'Pausar passagem automática das fotos'}
                      className="inline-flex size-8 items-center justify-center rounded-full bg-[#0A192F]/45 text-white backdrop-blur-md transition-colors hover:bg-[#0A192F]/75"
                    >
                      {pausado ? <Play className="size-3.5" aria-hidden /> : <Pause className="size-3.5" aria-hidden />}
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Legenda dinâmica com selo do cartão-postal */}
              {slideAtual ? (
                <div className="absolute inset-x-4 bottom-4 z-30 flex flex-col gap-1.5">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#0A192F]/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#E5C158] backdrop-blur-md">
                    <Palmtree className="size-3.5 shrink-0" aria-hidden />
                    {slideAtual.tag}
                  </span>
                  <p className="text-sm font-medium text-white drop-shadow-sm md:text-base">{slideAtual.legenda}</p>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-9 md:mt-11">
          <PlanejadorViajometroIntegrado />
        </div>
      </div>
    </header>
  );
}
