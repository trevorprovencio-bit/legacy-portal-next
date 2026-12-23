import type { NextConfig } from 'next';

// Published as a static site on GitHub Pages under /legacy-portal-next.
// Set NEXT_PUBLIC_BASE_PATH="" to serve from the root (e.g. on Vercel).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '/legacy-portal-next';

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  devIndicators: false, // the dev badge would sit on top of the All screens button
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' },
    },
  },
};

export default nextConfig;
