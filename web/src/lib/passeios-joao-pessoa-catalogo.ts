/*
  Liga os passeios de demonstração de João Pessoa ao catálogo oficial do seed (SPEC §3.7).
*/

import { JOAO_PESSOA_MASTER_CONFIG as SEED_JP } from "@/data/cities/joao-pessoa-pb.seed";
import type { Passeio } from "@/lib/guias-demo";
import type { Temporada } from "@/lib/temporadas";

/** Ordem do Passaporte VIP de 4 dias (Quinta → Domingo no exemplo oficial). */
export const IDS_PASSEIOS_PACOTE_OFICIAL_4D: string[] = [
  "jp-buggy-sul",
  "jp-praia-bela",
  "jp-areia-vermelha",
  "jp-catamara-seixas",
];

/** ID do passeio demo → ID do tour no seed (JP-01 …). */
export const MAPEAMENTO_PASSEIO_PARA_TOUR_SEED: Record<string, string> = {
  "jp-buggy-sul": "JP-01",
  "jp-praia-bela": "JP-02",
  "jp-areia-vermelha": "JP-03",
  "jp-catamara-seixas": "JP-04",
  "jp-buggy-norte": "JP-05",
  "jp-catama-jacare": "JP-07",
  "jp-city-tour": "JP-08",
  "jp-gastronomia": "JP-09",
};

export function obterTourSeedPorPasseio(passeioId: string): (typeof SEED_JP.toursCatalog)[number] | null {
  const tourId = MAPEAMENTO_PASSEIO_PARA_TOUR_SEED[passeioId];
  if (!tourId) return null;
  return SEED_JP.toursCatalog.find((item) => item.id === tourId) ?? null;
}

function liquidoSazonalDoTour(tour: (typeof SEED_JP.toursCatalog)[number], temporada: Temporada): number {
  if (temporada === "alta") return tour.pricingCoupleBRL.guideNetHighSeason;
  if (temporada === "baixa") return tour.pricingCoupleBRL.guideNetLowSeason;
  return tour.pricingCoupleBRL.guideNetMediumSeason;
}

/** Atualiza líquidos sazonais e vínculo com o seed; não altera títulos nem fotos. */
export function enriquecerPasseiosJoaoPessoaComSeed(passeios: Passeio[]): Passeio[] {
  return passeios.map((passeio) => {
    const tour = obterTourSeedPorPasseio(passeio.id);
    if (!tour) return passeio;
    return {
      ...passeio,
      valoresLiquidos: {
        alta: liquidoSazonalDoTour(tour, "alta"),
        media: liquidoSazonalDoTour(tour, "media"),
        baixa: liquidoSazonalDoTour(tour, "baixa"),
      },
    };
  });
}

export function catalogoTourIdDoPasseio(passeio: Passeio): string | null {
  return MAPEAMENTO_PASSEIO_PARA_TOUR_SEED[passeio.id] ?? null;
}