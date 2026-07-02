import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: [
    '@construction/auth',
    '@construction/api',
    '@construction/config',
    '@construction/database',
    '@construction/hooks',
    '@construction/i18n',
    '@construction/types',
    '@construction/ui',
    '@construction/utils',
  ],
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

export default nextConfig;
