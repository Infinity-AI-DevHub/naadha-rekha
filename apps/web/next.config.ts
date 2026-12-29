import type { NextConfig } from 'next';

const apiOrigin = new URL(process.env.API_ORIGIN ?? 'http://127.0.0.1:4000');
if (
  !['http:', 'https:'].includes(apiOrigin.protocol) ||
  apiOrigin.username ||
  apiOrigin.password
) {
  throw new Error('API_ORIGIN must be an HTTP(S) origin without credentials.');
}
const config: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: process.cwd() + '/../..' },
  async headers() {
    return [
      {
        source:
          '/concert-images/:file([a-z0-9-]+\\.[0-9a-f]{16}\\.(?:jpg|webp))',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      { source: '/api/:path*', destination: apiOrigin.origin + '/api/:path*' },
    ];
  },
};
export default config;
