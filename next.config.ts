import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Remove standalone mode to reduce build size
  // output: "standalone",
  experimental: {
    serverActions: {
      bodySizeLimit: "50mb", // Increase body size limit to 50MB (adjust as needed)
    },
    // Optimize bundle size
    optimizePackageImports: [
      "@heroicons/react",
      "@radix-ui/*",
      "lucide-react",
      "react-icons"
    ],
  },
  // Disable source maps in production
  productionBrowserSourceMaps: false,
  // Optimize images
  images: {
    formats: ['image/webp'],
  },
  webpack: (config, { isServer, dev }) => {
    // Enable WebAssembly support for mp4-muxer
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };

    // Handle `.node` files (native modules)
    config.module.rules.push({
      test: /\.node$/,
      use: "node-loader", // Use `node-loader` to handle native modules
    });

    // Exclude heavy packages from client-side bundling
    if (!isServer) {
      config.resolve.alias = {
        ...config.resolve.alias,
        '@aws-sdk/client-s3': false,
        '@aws-sdk/client-mediaconvert': false,
        '@aws-sdk/lib-storage': false,
        '@aws-sdk/s3-request-presigner': false,
        '@google-cloud/text-to-speech': false,
        '@google-cloud/translate': false,
        'fluent-ffmpeg': false,
        'sharp': false,
      };
      
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        stream: false,
        crypto: false,
        buffer: false,
      };
    }

    // Exclude server-only packages from Webpack bundling
    config.externals = config.externals || [];
    if (isServer) {
      config.externals.push({
        sharp: "commonjs sharp",
        "@aws-sdk/client-s3": "commonjs @aws-sdk/client-s3",
        "@aws-sdk/client-mediaconvert": "commonjs @aws-sdk/client-mediaconvert",
        "@aws-sdk/lib-storage": "commonjs @aws-sdk/lib-storage",
        "@aws-sdk/s3-request-presigner": "commonjs @aws-sdk/s3-request-presigner",
        "@google-cloud/text-to-speech": "commonjs @google-cloud/text-to-speech",
        "@google-cloud/translate": "commonjs @google-cloud/translate",
        "fluent-ffmpeg": "commonjs fluent-ffmpeg",
      });
    }

    // Disable webpack cache in production
    if (!dev) {
      config.cache = false;
    }

    return config;
  },
};

export default nextConfig;