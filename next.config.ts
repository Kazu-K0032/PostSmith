import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ["storage.googleapis.com"],
  },
  // 開発時のパフォーマンス最適化
  experimental: {
    optimizePackageImports: ["antd", "lucide-react", "@ant-design/icons"],
  },

  // 開発サーバーの最適化
  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) {
      // 開発時のビルド最適化
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      };
    }
    return config;
  },
};

export default nextConfig;
