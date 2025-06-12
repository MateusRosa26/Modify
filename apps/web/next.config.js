/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuração para monorepo
  transpilePackages: ['@modify/ui', '@modify/utils'],
  
  // Configurações de build otimizadas
  experimental: {
    optimizePackageImports: ['@modify/ui', '@modify/utils'],
  },
  
  // Configurações de imagem
  images: {
    domains: ['localhost', 'api.modify.com'],
    formats: ['image/webp', 'image/avif'],
  },
  
  // PWA ready
  generateBuildId: async () => {
    return process.env.BUILD_ID || `build-${Date.now()}`;
  },
  
  // Headers de segurança
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ];
  },
  
  // Redirects para SEO
  async redirects() {
    return [
      {
        source: '/designers',
        destination: '/explore/designers',
        permanent: true,
      },
      {
        source: '/produtos',
        destination: '/explore/products',
        permanent: true,
      },
    ];
  },
  
  // Rewrites para API (apenas se BACKEND_URL estiver definido)
  async rewrites() {
    const backendUrl = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL;
    
    if (backendUrl) {
      return [
        {
          source: '/api/:path*',
          destination: `${backendUrl}/api/:path*`,
        },
      ];
    }
    
    // Retorna array vazio se não houver backend configurado
    return [];
  },
};

module.exports = nextConfig; 