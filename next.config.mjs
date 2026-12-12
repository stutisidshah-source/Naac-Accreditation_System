/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ['tesseract.js', 'pdf-parse', '@xenova/transformers', 'onnxruntime-node', 'sharp'],
    outputFileTracingExcludes: {
      '*': ['./slm_package/**', './.git/**'],
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

export default nextConfig;
