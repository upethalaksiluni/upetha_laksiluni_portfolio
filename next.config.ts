import type { NextConfig } from "next";
import { PUBLIC_RELEASE_APPROVED } from "./src/config/release.config";
import { createSeoPolicy } from "./src/lib/seo/policy";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,

  async headers() {
    const policy = createSeoPolicy({
      runtime: process.env.NODE_ENV,
      mode: process.env.PORTFOLIO_DEPLOYMENT_ENV,
      hostingMode: process.env.VERCEL_ENV,
      productionOrigin: process.env.PORTFOLIO_PRODUCTION_ORIGIN,
      releaseApproved: PUBLIC_RELEASE_APPROVED,
    });
    const securityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
      },
      ...(process.env.NODE_ENV === "production"
        ? [
            {
              key: "Content-Security-Policy",
              value: [
                "default-src 'self'",
                "script-src 'self' 'unsafe-inline'",
                "style-src 'self' 'unsafe-inline'",
                "img-src 'self' data: blob:",
                "font-src 'self'",
                "connect-src 'self'",
                "worker-src 'self' blob:",
                "object-src 'none'",
                "frame-src 'none'",
                "base-uri 'self'",
                "frame-ancestors 'none'",
                "form-action 'self' mailto:",
              ].join("; "),
            },
          ]
        : []),
      ...(policy.mayIndex && policy.origin
        ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
        : []),
    ];
    return [
      { source: "/:path*", headers: securityHeaders },
      ...(!policy.mayIndex
        ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]
        : []),
      {
        source: "/documents/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },

  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 86400,
  },
};

export default nextConfig;
