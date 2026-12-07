/** @type {import('next').NextConfig} */

// Blog covers are served by clinicyza-server (/api/v1/public/files/{id}).
const api = new URL(process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1");

const nextConfig = {
  // Booking (patient sign-up, slot holds, confirmation) calls /api/v1/* on the website's own domain and
  // Next.js forwards it to clinicyza-server. The patient's auth cookies stay first-party, like the portals.
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${api.href.replace(/\/$/, "")}/:path*` }];
  },
  // cacheComponents / partialPrefetching are disabled: Ant Design's CSS-in-JS
  // (@ant-design/cssinjs) uses Math.random() in its style cache, which
  // Cache Components prerendering rejects.
  images: {
    remotePatterns: [
      {
        protocol: api.protocol.replace(":", ""),
        hostname: api.hostname,
        ...(api.port && { port: api.port }),
        pathname: "/api/v1/public/files/**",
      },
    ],
    // localhost resolves to a private IP, which the optimizer refuses by default (dev only)
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
  },
};

export default nextConfig;
