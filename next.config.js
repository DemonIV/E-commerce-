/** @type {import('next').NextConfig} */
const nextConfig = {
  // Görsel optimizasyonu
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'https',
        hostname: '**.cloudinary.com', // Eğer Cloudinary kullanacaksanız
      },
    ],
    formats: ['image/avif', 'image/webp'], // Modern formatlar
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Metadata için
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
        ],
      },
    ]
  },

  // Production optimizasyonları
  compress: true, // Gzip sıkıştırma
  poweredByHeader: false, // X-Powered-By header'ını kaldır
  
  // Next.js 15 - Turbopack kullan (çok daha hızlı)
  // Development'ta otomatik aktif
  
  // Experimental özellikler (Next.js 15)
  experimental: {
    // Turbopack'i production'da da kullan (opsiyonel)
    turbo: {
      rules: {
        '*.svg': {
          loaders: ['@svgr/webpack'],
          as: '*.js',
        },
      },
    },
  },
}

module.exports = nextConfig