import {
  BORAVIAJAR_SMART_DB,
  type TouristDestination,
} from "@/lib/planejador-inteligente-db";

/** Remove acentos para busca de destino ignorar maiúsculas e acentuação. */
export function semAcentoPlanejador(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/** Lista as 80 cidades em ordem alfabética. */
export function listarDestinosPlanejador(): TouristDestination[] {
  return Object.values(BORAVIAJAR_SMART_DB.destinations).sort((a, b) =>
    a.cityName.localeCompare(b.cityName, "pt-BR"),
  );
}

/** UFs presentes na base, em ordem alfabética. */
export function listarUfsPlanejador(): string[] {
  const ufs = new Set(Object.values(BORAVIAJAR_SMART_DB.destinations).map((d) => d.uf));
  return [...ufs].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

/** As 9 zonas bioclimáticas para o filtro do planejador. */
export function listarBiomasPlanejador(): { id: string; nome: string }[] {
  return Object.values(BORAVIAJAR_SMART_DB.climateZones)
    .map((z) => ({ id: z.zoneId, nome: z.zoneName }))
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

export function nomeBiomaPorId(zoneId: string): string {
  return BORAVIAJAR_SMART_DB.climateZones[zoneId]?.zoneName ?? zoneId;
}

/** Destino padrão ao abrir a aba (João Pessoa). */
export const SLUG_PADRAO_PLANEJADOR = "joao-pessoa-pb";