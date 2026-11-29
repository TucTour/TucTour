'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CityMasterConfigBase } from '@/data/cities/types';
import {
  calcularPrecificacaoRoteiro,
  calcularMultiplicadorEfetivo,
  type PricingChannel,
} from '@/lib/pricing-engine';
import { montarViajometro } from '@/lib/biome-adapter';
import type { PerfilAtivo } from '@/lib/city-hub-helpers';
import { selecoesIniciais, sincronizarDatasRoteiro } from '@/lib/city-hub-helpers';

export type CheckoutMode = 'LIVE' | 'PREVIEW';

type CityHubContextValue = {
  city: CityMasterConfigBase;
  checkoutMode: CheckoutMode;
  selectedMonth: number;
  setSelectedMonth: (m: number) => void;
  activeProfile: PerfilAtivo;
  setActiveProfile: (p: PerfilAtivo) => void;
  selectedTourIds: string[];
  tourDatesById: Record<string, string>;
  setTourDate: (tourId: string, iso: string) => void;
  toggleTour: (id: string) => void;
  setSelectedTourIds: (ids: string[]) => void;
  selectedPodId: string;
  setSelectedPodId: (id: string) => void;
  channel: PricingChannel;
  pricing: ReturnType<typeof calcularPrecificacaoRoteiro>;
  viajometro: ReturnType<typeof montarViajometro>;
  effectiveMultiplier: number;
  restaurarPacoteCampeao: () => void;
};

const CityHubContext = createContext<CityHubContextValue | null>(null);

export function useCityHub() {
  const ctx = useContext(CityHubContext);
  if (!ctx) throw new Error('useCityHub deve ser usado dentro de CityHubProvider');
  return ctx;
}

export function CityHubProvider({
  city,
  checkoutMode,
  channel,
  children,
}: {
  city: CityMasterConfigBase;
  checkoutMode: CheckoutMode;
  channel: PricingChannel;
  children: ReactNode;
}) {
  const inicio = selecoesIniciais(city);
  const [selectedMonth, setSelectedMonth] = useState(inicio.month);
  const [activeProfile, setActiveProfile] = useState<PerfilAtivo>('TODOS');
  const [selectedTourIds, setSelectedTourIds] = useState<string[]>(inicio.tourIds);
  const [selectedPodId, setSelectedPodId] = useState(inicio.podId);
  const [tourDatesById, setTourDatesById] = useState<Record<string, string>>(() =>
    sincronizarDatasRoteiro(inicio.tourIds, inicio.month, {}),
  );

  useEffect(() => {
    setTourDatesById((prev) => sincronizarDatasRoteiro(selectedTourIds, selectedMonth, prev));
  }, [selectedTourIds, selectedMonth]);

  const setTourDate = useCallback((tourId: string, iso: string) => {
    setTourDatesById((prev) => ({ ...prev, [tourId]: iso }));
  }, []);

  const toggleTour = useCallback((id: string) => {
    setSelectedTourIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const restaurarPacoteCampeao = useCallback(() => {
    setSelectedTourIds([...city.decoyBundleBenchmark4Days.tourIdsIncluded]);
  }, [city]);

  const effectiveMultiplier = calcularMultiplicadorEfetivo(city, selectedMonth);
  const pricing = calcularPrecificacaoRoteiro({
    city,
    selectedMonth,
    selectedTourIds,
    channel,
  });
  const viajometro = montarViajometro(city, selectedMonth);

  const value = useMemo(
    () => ({
      city,
      checkoutMode,
      selectedMonth,
      setSelectedMonth,
      activeProfile,
      setActiveProfile,
      selectedTourIds,
      tourDatesById,
      setTourDate,
      toggleTour,
      setSelectedTourIds,
      selectedPodId,
      setSelectedPodId,
      channel,
      pricing,
      viajometro,
      effectiveMultiplier,
      restaurarPacoteCampeao,
    }),
    [
      city,
      checkoutMode,
      selectedMonth,
      activeProfile,
      selectedTourIds,
      tourDatesById,
      selectedPodId,
      channel,
      pricing,
      viajometro,
      effectiveMultiplier,
      toggleTour,
      setTourDate,
      restaurarPacoteCampeao,
    ],
  );

  return <CityHubContext.Provider value={value}>{children}</CityHubContext.Provider>;
}