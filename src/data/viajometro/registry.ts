import { WAVE_1_CITIES_REGISTRY } from "@/data/cities";
import { adaptCityToViajometroModel } from "@/lib/viajometro/city-adapter";
import { bonitoConfig } from "./cities/bonito-ms";
import type {
  CityMasterConfig,
  ViajometroCityModel,
  ViajometroLiteConfig,
} from "./types";

/**
 * Registro central de destinos do Viajômetro (18 cidades ativas agora):
 * - 17 cidades completas oficiais da Onda 1 vindas diretamente de `src/data/cities/`
 *   (substituindo as versões provisórias de João Pessoa e Gramado pelos dados reais)
 * - Bonito (MS) como primeira cidade do Tier 2A no formato leve (`ViajometroLiteConfig`)
 *
 * Para expandir para as demais cidades até 30+, basta adicionar novos arquivos
 * leves em `TIER_2A_LITE_CITIES` abaixo.
 */
const WAVE_1_MASTER_CITIES: CityMasterConfig[] = Object.values(
  WAVE_1_CITIES_REGISTRY
);

const TIER_2A_LITE_CITIES: ViajometroLiteConfig[] = [bonitoConfig];

const NORMALIZED_CITIES: ViajometroCityModel[] = [
  ...WAVE_1_MASTER_CITIES.map(adaptCityToViajometroModel),
  ...TIER_2A_LITE_CITIES.map(adaptCityToViajometroModel),
];

export function getAllViajometroCities(): ViajometroCityModel[] {
  return NORMALIZED_CITIES;
}

export function getViajometroCityBySlug(
  slug: string
): ViajometroCityModel | undefined {
  return NORMALIZED_CITIES.find((city) => city.slug === slug);
}

export function getAllViajometroSlugs(): string[] {
  return NORMALIZED_CITIES.map((city) => city.slug);
}
