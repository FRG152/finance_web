import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    resolveAlias: {
      // `msw/browser` declara "node": null en sus exports y no se resuelve en el render del servidor.
      // Los mocks solo se ejecutan en el navegador (import dinámico en src/app/providers.tsx), así que
      // basta con apuntar al archivo para que el grafo del servidor compile.
      "msw/browser": "./node_modules/msw/lib/browser/index.js",
    },
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
