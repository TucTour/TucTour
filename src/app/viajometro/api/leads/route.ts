import { NextResponse } from "next/server";

/**
 * Rota de captura opcional de leads LGPD (PDF + alertas de viagem no WhatsApp).
 *
 * Schema SQL pronto para ativação rápida no Supabase + WhatsApp Business (Meta Cloud API):
 *
 * create table if not exists public.viajometro_pdf_leads (
 *   id uuid primary key default gen_random_uuid(),
 *   nome text not null,
 *   whatsapp text not null,
 *   lgpd_opt_in boolean not null default true,
 *   lgpd_opt_in_at timestamptz not null default now(),
 *   cidade text not null,
 *   cidade_slug text not null,
 *   data_checkin date,
 *   data_checkout date,
 *   score_medio integer not null,
 *   origem_aeroporto text,
 *   viajantes integer,
 *   categoria_hotel text,
 *   origem_captura text not null default 'viajometro_pdf_mvp',
 *   created_at timestamptz not null default now()
 * );
 *
 * alter table public.viajometro_pdf_leads enable row level security;
 * create index if not exists idx_viajometro_pdf_leads_city_created
 *   on public.viajometro_pdf_leads (cidade_slug, created_at desc);
 */

interface LeadCapturePayload {
  nome?: unknown;
  whatsapp?: unknown;
  lgpd_opt_in?: unknown;
  cidade?: unknown;
  cidade_slug?: unknown;
  data_checkin?: unknown;
  data_checkout?: unknown;
  score_medio?: unknown;
  origem_aeroporto?: unknown;
  viajantes?: unknown;
  categoria_hotel?: unknown;
}

function normalizeWhatsAppDigits(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length >= 10 && digits.length <= 11) {
    return `55${digits}`;
  }
  if (digits.length >= 12 && digits.length <= 13 && digits.startsWith("55")) {
    return digits;
  }
  return null;
}

function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export async function POST(request: Request) {
  let body: LeadCapturePayload;
  try {
    body = (await request.json()) as LeadCapturePayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Dados inválidos na solicitação." },
      { status: 400 }
    );
  }

  const nome = typeof body.nome === "string" ? body.nome.trim() : "";
  const whatsappRaw =
    typeof body.whatsapp === "string" ? body.whatsapp.trim() : "";
  const whatsappNormalized = normalizeWhatsAppDigits(whatsappRaw);
  const lgpdOptIn = body.lgpd_opt_in === true;
  const cidade = typeof body.cidade === "string" ? body.cidade.trim() : "";
  const cidadeSlug =
    typeof body.cidade_slug === "string" ? body.cidade_slug.trim() : "";
  const scoreRaw = Number(body.score_medio);

  if (nome.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Informe seu nome para preparar o PDF." },
      { status: 400 }
    );
  }
  if (!whatsappNormalized) {
    return NextResponse.json(
      {
        ok: false,
        error: "Informe um número de WhatsApp válido com DDD (ex: 11 99999-9999).",
      },
      { status: 400 }
    );
  }
  if (!lgpdOptIn) {
    return NextResponse.json(
      {
        ok: false,
        error: "Marque a confirmação de consentimento LGPD antes de baixar.",
      },
      { status: 400 }
    );
  }
  if (!cidade || !cidadeSlug) {
    return NextResponse.json(
      { ok: false, error: "Destino não identificado." },
      { status: 400 }
    );
  }

  const record = {
    nome: nome.slice(0, 120),
    whatsapp: whatsappNormalized,
    lgpd_opt_in: true,
    lgpd_opt_in_at: new Date().toISOString(),
    cidade: cidade.slice(0, 140),
    cidade_slug: cidadeSlug.slice(0, 120),
    data_checkin: isIsoDate(body.data_checkin) ? body.data_checkin : null,
    data_checkout: isIsoDate(body.data_checkout) ? body.data_checkout : null,
    score_medio: Number.isFinite(scoreRaw)
      ? Math.max(0, Math.min(100, Math.round(scoreRaw)))
      : 0,
    origem_aeroporto:
      typeof body.origem_aeroporto === "string" && body.origem_aeroporto.trim()
        ? body.origem_aeroporto.trim().slice(0, 16)
        : null,
    viajantes:
      Number.isFinite(Number(body.viajantes)) && Number(body.viajantes) >= 1
        ? Math.min(10, Math.round(Number(body.viajantes)))
        : 2,
    categoria_hotel:
      typeof body.categoria_hotel === "string" && body.categoria_hotel.trim()
        ? body.categoria_hotel.trim().slice(0, 24)
        : "padrao",
    origem_captura: "viajometro_pdf_mvp",
  };

  const supabaseUrl =
    process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    "";

  if (supabaseUrl.trim() && supabaseKey.trim()) {
    try {
      const endpoint = `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/viajometro_pdf_leads`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify(record),
      });
      if (res.ok) {
        return NextResponse.json({
          ok: true,
          persisted: "supabase",
          lead: record,
        });
      }
    } catch {
      // Não bloqueia a entrega do PDF no MVP se o banco externo oscilar
    }
  }

  return NextResponse.json({
    ok: true,
    persisted: "mvp_ready",
    lead: record,
  });
}
