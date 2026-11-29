import type { NextConfig } from "next";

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
  // Link da Bio do guia: boraviajar.com.br/@zeno abre a página interna /guia/zeno.
  async rewrites() {
    return [
      {
        source: "/@:handle",
        destination: "/guia/:handle",
      },
    ];
  },
};

export default nextConfig;
