import type { MetadataRoute } from "next";

const SHARED_DISALLOW = [
  "/_next/data/",
  "/_vercel/",
  "/api/",
  "/auth/",
  "/search",
  "/*?fl=",
  "/*&fl=",
  "/*?cv=",
  "/*&cv=",
  "/*?tg=",
  "/*&tg=",
  "/*?sort=",
  "/*&sort=",
  "/*?page=1[1-9]",
  "/*?page=[2-9][0-9]",
];

/**
 * FIXED (v2 - PR #1):
 * - Deduplicates legacy scraper rules.
 * - Blocks faceted/sort parameters and deep pagination crawl waste.
 * - Adds explicit AI search citation allowance vs. AI training crawler controls.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "MegaIndex.ru", disallow: "/" },
      { userAgent: "Bytespider", disallow: "/" },
      { userAgent: "SemrushBot", disallow: "/" },
      { userAgent: "DataForSeoBot", disallow: "/" },
      // AI search citation crawlers: allow canonical content, block faceted/deep waste
      {
        userAgent: ["OAI-SearchBot", "PerplexityBot"],
        allow: "/",
        disallow: SHARED_DISALLOW,
      },
      // AI model training crawlers: explicitly scoped
      {
        userAgent: ["GPTBot", "ClaudeBot", "meta-externalagent"],
        disallow: ["/", ...SHARED_DISALLOW],
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: SHARED_DISALLOW,
      },
    ],
    sitemap: "https://example-edu.com/sitemap-index.xml",
  };
}
