import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: the dashboard is plain files (Cloudflare Pages / any static host);
  // it talks to the API at NEXT_PUBLIC_API_URL from the browser.
  output: "export",
  images: { unoptimized: true },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    turbo: {},
  },
  // Exclude beta folder from build
  webpack: (config) => {
    config.watchOptions = {
      ...config.watchOptions,
      ignored: ['**/beta/**', '**/node_modules/**'],
    };
    return config;
  },
};

export default nextConfig;

import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
