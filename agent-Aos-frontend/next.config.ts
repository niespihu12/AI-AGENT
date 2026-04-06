import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone', // Requerido para Docker — genera imagen mínima autónoma
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
};

export default nextConfig;
