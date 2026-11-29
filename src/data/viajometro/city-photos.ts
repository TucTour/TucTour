export interface CityPhotoAsset {
  heroImageUrl: string;
  cardImageUrl: string;
  imageAlt: string;
}

function unsplashPair(photoId: string, imageAlt: string): CityPhotoAsset {
  return {
    heroImageUrl: `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1400&q=80`,
    cardImageUrl: `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=800&q=80`,
    imageAlt,
  };
}

/**
 * Curadoria fotográfica exclusiva por destino (Unsplash alta qualidade).
 * Cada cidade tem sua foto própria tanto nos cards da Home quanto no Hero.
 */
export const CITY_PHOTO_ASSETS: Record<string, CityPhotoAsset> = {
  "joao-pessoa-pb": unsplashPair(
    "photo-1507525428034-b723cf961d3e",
    "Praia ensolarada de águas turquesa e areia clara em João Pessoa, Paraíba"
  ),
  "porto-de-galinhas-pe": unsplashPair(
    "photo-1519046904884-53103b34b206",
    "Piscinas naturais cristalinas e coqueiros em Porto de Galinhas, Pernambuco"
  ),
  "recife-olinda-pe": {
    heroImageUrl: "/viajometro/cities/recife-olinda-pe.jpg",
    cardImageUrl: "/viajometro/cities/recife-olinda-pe.jpg",
    imageAlt: "Praia de Boa Viagem com coqueiros e orla urbana de Recife, Pernambuco",
  },
  "natal-pipa-rn": unsplashPair(
    "photo-1506929562872-bb421503ef21",
    "Falésias douradas e mar azul-turquesa no litoral de Natal e Pipa, Rio Grande do Norte"
  ),
  "maceio-al": unsplashPair(
    "photo-1544551763-46a013bb70d5",
    "Águas cristalinas em tons de verde-esmeralda em Maceió, Alagoas"
  ),
  "maragogi-al": unsplashPair(
    "photo-1473116763249-2faaef81ccda",
    "Bancos de areia e águas rasas transparentes em Maragogi, Alagoas"
  ),
  "salvador-ba": unsplashPair(
    "photo-1504681869696-d977211a5f4c",
    "Costa vibrante com palmeiras e mar baiano em Salvador e Praia do Forte"
  ),
  "porto-seguro-ba": unsplashPair(
    "photo-1535262412227-85541e910204",
    "Coqueiros à beira-mar e areia dourada em Porto Seguro, Arraial d'Ajuda e Trancoso"
  ),
  "fortaleza-ce": unsplashPair(
    "photo-1471922694854-ff1b63b20054",
    "Sol brilhante e brisa do mar nas praias de Fortaleza e Litoral Cearense"
  ),
  "jericoacoara-ce": unsplashPair(
    "photo-1510414842594-a61c69b5ae57",
    "Lagoa cristalina, céu azul e clima paradisíaco em Jericoacoara, Ceará"
  ),
  "arraial-do-cabo-rj": unsplashPair(
    "photo-1505142468610-359e7d316be0",
    "Águas azuis cristalinas cercadas por morros verdes em Arraial do Cabo, Rio de Janeiro"
  ),
  "buzios-rj": unsplashPair(
    "photo-1468413253725-0d5181091126",
    "Enseadas charmosas e barcos ancorados em Armação dos Búzios, Rio de Janeiro"
  ),
  "cabo-frio-rj": unsplashPair(
    "photo-1499793983690-e29da59ef1c2",
    "Areia branquinha e mar azul vibrante em Cabo Frio, Região dos Lagos"
  ),
  "paraty-ilha-grande-rj": unsplashPair(
    "photo-1500375592092-40eb2168fd21",
    "Baía esmeralda rodeada por Mata Atlântica em Paraty e Ilha Grande"
  ),
  "gramado-canela-rs": unsplashPair(
    "photo-1464822759023-fed622ff2c3b",
    "Paisagem acolhedora de montanha e araucárias na Serra Gaúcha, Gramado e Canela"
  ),
  "foz-do-iguacu-pr": unsplashPair(
    "photo-1432405972618-c60b0225b8f9",
    "Cataratas exuberantes cercadas por floresta verde em Foz do Iguaçu, Paraná"
  ),
  "ouro-preto-tiradentes-capitolio-mg": unsplashPair(
    "photo-1470071459604-3b5ec3a7fe05",
    "Montanhas mineiras, vales verdes e atmosfera histórica em Ouro Preto, Tiradentes e Capitólio"
  ),
  "bonito-ms": unsplashPair(
    "photo-1506744038136-46273834b3fb",
    "Águas cristalinas e natureza preservada em Bonito, Mato Grosso do Sul"
  ),
};

export function getCityPhotoAsset(
  slug: string,
  cityName: string
): CityPhotoAsset {
  return (
    CITY_PHOTO_ASSETS[slug] ??
    unsplashPair(
      "photo-1507525428034-b723cf961d3e",
      `Vista ensolarada de ${cityName}, Brasil`
    )
  );
}
