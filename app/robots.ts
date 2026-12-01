import type { MetadataRoute } from "next";

/**
 * BASELINE (v1 - BEFORE FIX):
 * Contains duplicate entries, misses deep pagination/sort rules,
 * and lacks explicit AI search/training bot directives.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "MegaIndex.ru", disallow: "/" },
      { userAgent: "MegaIndex.ru/2.0", disallow: "/" },
      { userAgent: "Bytespider", disallow: "/" },
      { userAgent: "SemrushBot", disallow: "/" },
      {
        userAgent: "*",
        disallow: [
          "/_next/data/",
          "/api/",
          "/search",
          "/*?fl=",
          "/*&fl=",
          "/*?cv=",
          "/*?tg=",
        ],
      },
    ],
    sitemap: "https://example-edu.com/sitemap-index.xml",
  };
}
