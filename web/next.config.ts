import type { NextConfig } from "next";

// CSP: GA4 e Clarity entram por script inline, então 'unsafe-inline' fica até migrarmos para nonce.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.clarity.ms https://scripts.clarity.ms",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com https://www.google-analytics.com https://*.clarity.ms https://c.bing.com",
  "font-src 'self' data:",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://*.clarity.ms",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    // As fotos da home usam quality={70}. Sem isso o Next.js 16 recusa a imagem.
    qualities: [70, 75],
    // Fotos reais das cidades no cartucho Viajômetro
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Índice antigo do especialista → planejador e /viajometro exato → home canônica (as rotas de cidades e 216 subpáginas permanecem).
  async redirects() {
    return [
      {
        source: "/viajometro",
        destination: "/",
        permanent: true,
      },
      {
        source: "/pergunte-ao-especialista",
        destination: "/planejador-inteligente",
        permanent: true,
      },
    ];
  },
  // Link da Bio do guia: tuctour.com.br/@zeno abre a página interna /guia/zeno.
  async rewrites() {
    // /api/v1/* -> FastAPI. API_URL is server-only (read at build time by Next).
    const apiUrl = (process.env.API_URL ?? "http://localhost:8000").replace(/\/+$/, "");
    return [
      { source: "/api/v1/:path*", destination: `${apiUrl}/v1/:path*` },
      {
        source: "/@:handle",
        destination: "/guia/:handle",
      },
    ];
  },
};

export default nextConfig;
