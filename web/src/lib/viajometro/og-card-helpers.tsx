import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactElement } from "react";
import type { ViajometroCityModel } from "@/data/viajometro/types";
import { getBiomePresentation } from "@/lib/viajometro/biome-adapter";
import { formatBestMonthsSummary } from "@/lib/viajometro/city-adapter";

export const HOME_OG_PHOTO = "imagens/hero-jp/hero-jp-1-coqueirinho.jpg";
export const TUC_EMBLEM_ASSET = "viajometro/tuc-emblem-official.png";

export const LOCAL_OG_PHOTO_BY_SLUG: Record<string, string> = {
  "joao-pessoa-pb": "imagens/polo-joao-pessoa.jpg",
  "porto-de-galinhas-pe": "imagens/hero-jp/hero-jp-2-piscinas.jpg",
  "recife-olinda-pe": "imagens/polos/recife-olinda.jpg",
  "natal-pipa-rn": "imagens/hero-jp/hero-jp-3-buggy.jpg",
  "maceio-al": "imagens/polos/cabo-frio.jpg",
  "maragogi-al": "imagens/hero-jp/hero-jp-2-piscinas.jpg",
  "salvador-ba": "imagens/polos/salvador-litoral.jpg",
  "porto-seguro-ba": "imagens/polos/porto-de-galinhas.jpg",
  "fortaleza-ce": "imagens/hero-praia.jpg",
  "jericoacoara-ce": "imagens/hero-jp/hero-jp-3-buggy.jpg",
  "arraial-do-cabo-rj": "imagens/polos/cabo-frio.jpg",
  "buzios-rj": "imagens/polos/porto-de-galinhas.jpg",
  "cabo-frio-rj": "imagens/polos/cabo-frio.jpg",
  "paraty-ilha-grande-rj": "imagens/hero-jp/hero-jp-1-coqueirinho.jpg",
  "gramado-canela-rs": "imagens/polos/gramado-canela.jpg",
  "foz-do-iguacu-pr": "imagens/rs-canions.jpg",
  "ouro-preto-tiradentes-capitolio-mg": "imagens/mg-ouro-preto.jpg",
  "bonito-ms": "imagens/polos/maceio-litoral.jpg",
};

export async function loadPublicImageAsDataUrl(
  relativePath: string
): Promise<string | null> {
  try {
    const cleanRel = relativePath.replace(/^\/+/, "");
    const absPath = join(process.cwd(), "public", cleanRel);
    const buffer = await readFile(absPath);
    const mime = cleanRel.toLowerCase().endsWith(".png")
      ? "image/png"
      : "image/jpeg";
    return `data:${mime};base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

function renderBrandBadge(tucEmblemSrc?: string | null): ReactElement {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        backgroundColor: "rgba(255, 255, 255, 0.96)",
        borderRadius: 999,
        padding: "8px 22px",
        border: "2px solid rgba(249, 115, 22, 0.72)",
      }}
    >
      {tucEmblemSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={tucEmblemSrc}
          alt=""
          width={36}
          height={32}
          style={{ objectFit: "contain", marginRight: 10 }}
        />
      ) : (
        <svg
          width="34"
          height="28"
          viewBox="0 0 64 52"
          fill="none"
          style={{ marginRight: 10 }}
        >
          <path
            d="M8 10C18 12 27 20 33 27C37 22 42 18 48 18C49 24 44 35 34 40C24 44 14 48 6 50C12 41 16 33 17 28C11 23 6 16 8 10Z"
            fill="#011E69"
          />
          <path
            d="M44 17C52 16 60 19 62 24C57 25 50 25 44 23V17Z"
            fill="#F97316"
          />
        </svg>
      )}
      <span
        style={{
          fontSize: 19,
          fontWeight: 900,
          letterSpacing: "0.06em",
          color: "#011E69",
        }}
      >
        TUCTOUR · VIAJÔMETRO
      </span>
    </div>
  );
}

export function renderHomeOgCard(
  photoSrc: string | null,
  tucEmblemSrc?: string | null
): ReactElement {
  return (
    <div
      style={{
        width: 1200,
        height: 630,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#011E69",
        color: "#FFFFFF",
        padding: "52px 60px",
        fontFamily: "sans-serif",
      }}
    >
      {photoSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoSrc}
          alt=""
          width={1200}
          height={630}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            objectFit: "cover",
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 1200,
          height: 630,
          display: "flex",
          background:
            "linear-gradient(105deg, rgba(1,30,105,0.94) 0%, rgba(1,30,105,0.82) 56%, rgba(1,30,105,0.44) 100%)",
        }}
      />

      {/* Topo */}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        {renderBrandBadge(tucEmblemSrc)}
        <div
          style={{
            display: "flex",
            backgroundColor: "rgba(196, 160, 104, 0.24)",
            border: "1.5px solid rgba(230, 210, 164, 0.7)",
            borderRadius: 999,
            padding: "10px 20px",
            fontSize: 18,
            fontWeight: 700,
            color: "#F4E3BD",
          }}
        >
          Seu planejador inteligente de viagens
        </div>
      </div>

      {/* Centro */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          maxWidth: 940,
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 56,
            fontWeight: 900,
            lineHeight: 1.12,
            letterSpacing: "-0.02em",
            color: "#FFFFFF",
          }}
        >
          Descubra quando ir e para onde viajar no Brasil
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 22,
            fontSize: 25,
            fontWeight: 700,
            color: "#E6D2A4",
            lineHeight: 1.35,
          }}
        >
          Clima INMET · Tábua de marés por porto · Orçamento pela sua cidade
        </div>
      </div>

      {/* Base */}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1.5px solid rgba(230, 210, 164, 0.35)",
          paddingTop: 22,
          width: "100%",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          {[
            "18 destinos pelo Brasil",
            "Calendário dia a dia",
            "100% Gratuito · Sem login",
          ].map((pill) => (
            <div
              key={pill}
              style={{
                display: "flex",
                backgroundColor: "rgba(255, 255, 255, 0.14)",
                border: "1px solid rgba(255, 255, 255, 0.28)",
                borderRadius: 999,
                padding: "8px 16px",
                marginRight: 12,
                fontSize: 17,
                fontWeight: 700,
                color: "#FFFFFF",
              }}
            >
              {pill}
            </div>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 21,
            fontWeight: 800,
            color: "#FDE68A",
          }}
        >
          tuctour.com.br
        </div>
      </div>
    </div>
  );
}

export function renderCityOgCard(
  city: ViajometroCityModel,
  photoSrc: string | null,
  tucEmblemSrc?: string | null
): ReactElement {
  const bestMonths = formatBestMonthsSummary(city.bestMonths);
  const biome = getBiomePresentation(city.biome);
  const titleFontSize = city.name.length <= 22 ? 54 : 44;

  const secondaryLine = city.tideProfile
    ? `Tábua de marés (${city.tideProfile.stationName}) · Estadia ideal: ${city.idealTripLength}`
    : `${biome.badgeLabel} · Estadia ideal: ${city.idealTripLength}`;

  return (
    <div
      style={{
        width: 1200,
        height: 630,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#011E69",
        color: "#FFFFFF",
        padding: "50px 58px",
        fontFamily: "sans-serif",
      }}
    >
      {photoSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoSrc}
          alt=""
          width={1200}
          height={630}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            objectFit: "cover",
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 1200,
          height: 630,
          display: "flex",
          background:
            "linear-gradient(105deg, rgba(1,30,105,0.94) 0%, rgba(1,30,105,0.82) 56%, rgba(1,30,105,0.44) 100%)",
        }}
      />

      {/* Topo */}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        {renderBrandBadge(tucEmblemSrc)}
        <div
          style={{
            display: "flex",
            backgroundColor: "rgba(1, 30, 105, 0.72)",
            border: "1.5px solid rgba(255, 255, 255, 0.32)",
            borderRadius: 999,
            padding: "10px 20px",
            fontSize: 18,
            fontWeight: 700,
            color: "#FFFFFF",
          }}
        >
          {city.region} · {city.stateName}
        </div>
      </div>

      {/* Centro */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          maxWidth: 980,
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#E6D2A4",
          }}
        >
          QUANDO IR PARA
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 10,
            fontSize: titleFontSize,
            fontWeight: 900,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            color: "#FFFFFF",
          }}
        >
          {city.name}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginTop: 22,
          }}
        >
          <div
            style={{
              display: "flex",
              backgroundColor: "#E6D2A4",
              color: "#011E69",
              borderRadius: 999,
              padding: "10px 22px",
              fontSize: 21,
              fontWeight: 800,
            }}
          >
            Melhores meses: {bestMonths}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 16,
            fontSize: 21,
            fontWeight: 600,
            color: "rgba(255, 255, 255, 0.92)",
          }}
        >
          {secondaryLine}
        </div>
      </div>

      {/* Base */}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1.5px solid rgba(230, 210, 164, 0.35)",
          paddingTop: 22,
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 19,
            fontWeight: 700,
            color: "rgba(255, 255, 255, 0.9)",
          }}
        >
          Calendário dia a dia · Orçamento por origem · Roteiro em PDF grátis
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 21,
            fontWeight: 800,
            color: "#FDE68A",
          }}
        >
          tuctour.com.br
        </div>
      </div>
    </div>
  );
}
