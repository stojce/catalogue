/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: true,
    typedRoutes: true,
  },
  env: {
    API_BASE_URL: process.env.API_BASE_URL,
  },
  images: {
    domains: ['images.unsplash.com', 'cdn.catalogue.com'],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.API_BASE_URL}/:path*`,
      },
    ]
  },
}

module.exports = nextConfig
