import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // Bun cannot load Turbopack's generated database package aliases in dev.
  ...(process.env.NODE_ENV === "development" && process.versions.bun
    ? { transpilePackages: ["@prisma/client", "pg"] }
    : {}),
  async redirects() {
    return [
      {
        source: "/en/projects/:path*",
        destination: "/en/work/:path*",
        permanent: true,
      },
      {
        source: "/id/projects/:path*",
        destination: "/id/karya/:path*",
        permanent: true,
      },
      {
        source: "/id/work/:path*",
        destination: "/id/karya/:path*",
        permanent: true,
      },
      {
        source: "/projects/:path*",
        destination: "/en/work/:path*",
        permanent: true,
      },
      ...[
        [
          "designing-simple-interfaces",
          "designing-interfaces-that-feel-simple-to-use",
        ],
        [
          "from-figma-to-browser",
          "bringing-interface-designs-into-the-browser",
        ],
        [
          "details-that-matter",
          "small-details-that-make-digital-experiences-feel-better",
        ],
      ].flatMap(([oldSlug, slug]) =>
        ["en", "id"].map((locale) => ({
          source: `/${locale}/blog/${oldSlug}/:path*`,
          destination: `/${locale}/blog/${slug}/:path*`,
          permanent: true,
        }))
      ),
    ];
  },
  cacheComponents: false,
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/yqzh1tij/production/**",
      },
    ],
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
