/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    domains: ['localhost'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },

  // 👇 AÑADIDO: proxy interno de Next para evitar CORS en dev
  async rewrites() {
    return [
      {
        source: '/auth/:path*',
        destination: 'http://192.168.1.3:8080/auth/:path*', // <-- IP de tu backend (Mac)
      },
      // Si luego tienes más rutas REST:
      // { source: '/api/:path*', destination: 'http://192.168.1.3:8080/api/:path*' },
    ];
  },
};

export default nextConfig;
