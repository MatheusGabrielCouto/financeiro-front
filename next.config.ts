import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Uploads de PDF (até 10 MB) passam pelo middleware; folga para o multipart
    proxyClientMaxBodySize: "12mb",
  },
  async rewrites() {
    const apiUrl = process.env.API_URL ?? "http://localhost:3333"
    return [
      {
        source: "/uploads/recipes/:path*",
        destination: `${apiUrl}/uploads/recipes/:path*`,
      },
    ]
  },
}

export default nextConfig;
