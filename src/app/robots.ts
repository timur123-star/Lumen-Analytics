import type { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://lumen-analytics.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Authenticated app surfaces and the AI/api routes are not useful
        // for crawlers and shouldn't compete for impressions with marketing.
        disallow: [
          "/dashboard",
          "/revenue",
          "/growth",
          "/insights",
          "/customers",
          "/billing",
          "/activity",
          "/settings",
          "/team",
          "/developers",
          "/webhooks",
          "/audit",
          "/help",
          "/login",
          "/api/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
