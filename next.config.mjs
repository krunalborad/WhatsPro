/** @type {import('next').NextConfig} */
const nextConfig = { reactStrictMode: true, experimental: { serverComponentsExternalPackages: ["bullmq", "ioredis", "bcryptjs"] } };
export default nextConfig;
