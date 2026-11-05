import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  /*
   * Partial Prefetching desactivado (ver docs/05-decisiones-tecnicas.md, ADR-013):
   * con él, las URL no prerenderizadas reciben un shell inmediato con estado 200,
   * de modo que un slug inexistente responde "soft 404". Sin él, la primera visita
   * a una URL nueva se renderiza completa y `notFound()` devuelve un 404 real.
   */
  partialPrefetching: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
