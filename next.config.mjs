const backendApiUrl = process.env.BACKEND_API_URL?.replace(/\/$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "20mb"
    }
  },
  async rewrites() {
    if (!backendApiUrl) return [];
    return [
      {
        source: "/api/:path*",
        destination: `${backendApiUrl}/api/:path*`
      }
    ];
  }
};

export default nextConfig;
