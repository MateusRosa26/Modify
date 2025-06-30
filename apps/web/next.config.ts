import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Configuração para monorepo
  transpilePackages: ["@modify/ui", "@modify/utils"],
  
  // Evitar loops infinitos em dev
  experimental: {
    turbo: {
      rules: {
        // Configurações específicas do Turbopack para monorepos
      }
    }
  },
  
  // File watching otimizado
  webpack: (config, { dev }) => {
    if (dev) {
      // Reduzir file watching agressivo
      config.watchOptions = {
        ...config.watchOptions,
        poll: 1000,
        aggregateTimeout: 300,
        ignored: [
          '**/node_modules/**',
          '**/.git/**',
          '**/.next/**',
          '**/dist/**',
          '**/build/**'
        ]
      };
    }
    return config;
  }
};

export default nextConfig;
