import type { NextConfig } from 'next';

const pagesBuild = process.env.GITHUB_PAGES === 'true';
const basePath = pagesBuild ? (process.env.PAGES_BASE_PATH ?? '/econometria-ii-estudo') : '';

const nextConfig: NextConfig = {
  devIndicators: false,
  basePath,
  env: { NEXT_PUBLIC_SHOW_REFERENCE_MATERIALS: String(!pagesBuild) },
  ...(pagesBuild ? { output: 'export' } : {
    async headers() {
      return [{
        source: '/:path*',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ],
      }];
    },
  }),
};
export default nextConfig;
