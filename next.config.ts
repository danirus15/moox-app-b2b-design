import type { NextConfig } from "next";
import { DEFAULT_KLIEN, KLIEN } from "./src/lib/klien";

// URL lama tanpa awalan klien. "shop" hanya persis /shop, karena public/shop berisi gambar.
const oldPaths = [
  "/:section(home|whats-new|booking|location|terms|loyalty|feedback|faqs|profile|moox|onboarding)/:path*",
  "/:section(shop)",
];

const nextConfig: NextConfig = {
  // Badge dev di kanan bawah supaya tidak menutupi sidebar
  devIndicators: { position: "bottom-right" },
  // Allow dev requests from other devices on the local network (phone, etc.)
  allowedDevOrigins: ["192.168.5.102"],
  // Arahkan URL lama ke klien yang sesuai: /moox/ai?client=byd menjadi /pabrik-mesin/moox/ai
  async redirects() {
    return oldPaths.flatMap((source) => {
      const target = source.endsWith("/:path*") ? "/:section/:path*" : "/:section";
      return [
        ...KLIEN.map((k) => ({
          source,
          has: [{ type: "query" as const, key: "client", value: k.client }],
          destination: `/${k.slug}${target}`,
          permanent: false,
        })),
        { source, destination: `/${DEFAULT_KLIEN}${target}`, permanent: false },
      ];
    });
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
