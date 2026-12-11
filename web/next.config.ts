import type { NextConfig } from "next";

// CSP: GA4 e Clarity entram por script inline, então 'unsafe-inline' fica até migrarmos para nonce.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.clarity.ms https://scripts.clarity.ms",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.google-analytics.com https://*.clarity.ms https://c.bing.com",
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
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
];

const nextConfig: NextConfig = {
  /* config options here */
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
  // Screens outside the hybrid model (spec hybrid-frontend) land on the home.
  async redirects() {
    // Hidden until after the launch (#279): temporary, so browsers do not remember it.
    const hidden = { source: "/viajometro/passeios", destination: "/viajometro", permanent: false };
    return [hidden, ...[
      "/",
      "/planejador-inteligente",
      "/guias",
      "/guia/:path*",
      "/@:handle",
      "/guia-onboarding",
      "/embaixadores",
      "/fechamento",
      "/reserva",
      "/roteiro",
      "/destinos/:path*",
      "/conheca-o-tuc",
      "/pergunte-ao-especialista/:path*",
      "/viajometro/descobrir",
      "/viajometro/imersivo",
      "/viajometro/conheca-o-tuc",
      "/viajometro/:slug(arraial-do-cabo-rj|buzios-rj|cabo-frio-rj|fortaleza-ce|foz-do-iguacu-pr|gramado-canela-rs|jericoacoara-ce|joao-pessoa-pb|maceio-al|maragogi-al|natal-pipa-rn|ouro-preto-tiradentes-capitolio-mg|paraty-ilha-grande-rj|porto-de-galinhas-pe|porto-seguro-ba|recife-olinda-pe|salvador-ba|bonito-ms)",
    ].map((source) => ({ source, destination: "/viajometro", permanent: true }))];
  },
  async rewrites() {
    // /api/* -> FastAPI (/api/geo is a route of this app and wins over the rewrite). API_URL is server-only (read at build time by Next).
    const apiUrl = (process.env.API_URL ?? "http://localhost:8000").replace(/\/+$/, "");
    if (!URL.canParse(apiUrl)) throw new Error(`API_URL must be a full URL (http://host:port), got "${apiUrl}"`);
    return [
      { source: "/api/:path*", destination: `${apiUrl}/:path*` }
    ];
  },
};

export default nextConfig;
