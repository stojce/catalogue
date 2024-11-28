const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  experimental: {
    outputFileTracingRoot: path.join(__dirname, '../..'),
  },
  env: {
    CATALOG_PROCESSING_CONCURRENCY: process.env.CATALOG_PROCESSING_CONCURRENCY || '5',
    AI_CATEGORIZATION_ENABLED: process.env.AI_CATEGORIZATION_ENABLED === 'true',
    DYNAMIC_PRICING_ENABLED: process.env.DYNAMIC_PRICING_ENABLED === 'true',
    MAX_CATALOG_SIZE: parseInt(process.env.MAX_CATALOG_SIZE) || 10000,
  },
  images: {
    domains: ['images.unsplash.com', 'placehold.co'],
  },
  async redirects() {
    return [
      {
        source: '/api/v1/:path*',
        destination: '/api/:path*',
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig
