import type { Metadata } from "next";
import { LOCALE_PREFIXES, type ListingQueryResult } from "./programs";

export const DEEP_PAGINATION_LIMIT = 10;
export const MIN_INDEXABLE_RESULTS = 3;

/**
 * FIXED (v2 - PR #1):
 * 1. Prevents hreflang/canonical mismatches by emitting hreflang ONLY on clean Page-1 canonical listings.
 * 2. Enforces noindex, follow for zero-result/thin (< 3 programs), deep pagination (page > 10),
 *    and faceted/sorted parameter URLs (?fl=, ?cv=, ?tg=, ?sort=).
 * 3. Strips faceted/tracking params from canonical URLs so canonical always points to the clean base path.
 */
export function buildListingMetadata(result: ListingQueryResult): Metadata {
  const baseUrl = `${LOCALE_PREFIXES[result.locale]}/${result.slugPath}`;

  const isThinOrZero = result.totalCount < MIN_INDEXABLE_RESULTS;
  const isDeepPagination = result.page > DEEP_PAGINATION_LIMIT;
  const shouldIndex = !isThinOrZero && !isDeepPagination && !result.hasFilterParams;

  const canonicalUrl =
    !result.hasFilterParams && result.page > 1
      ? `${baseUrl}?page=${result.page}`
      : baseUrl;

  const isCleanPageOne = shouldIndex && result.page === 1;

  const languages: Record<string, string> | undefined = isCleanPageOne
    ? {
        "x-default": `${LOCALE_PREFIXES.en}/${result.slugPath}`,
        en: `${LOCALE_PREFIXES.en}/${result.slugPath}`,
        es: `${LOCALE_PREFIXES.es}/${result.slugPath}`,
        "fr-fr": `${LOCALE_PREFIXES["fr-fr"]}/${result.slugPath}`,
      }
    : undefined;

  return {
    title:
      result.page > 1
        ? `Page ${result.page} of ${result.totalPages} · ${result.totalCount} Study Programs`
        : `${result.totalCount} Study Programs Abroad`,
    description: `Browse ${result.totalCount} verified university programs across Europe and online.`,
    robots: {
      index: shouldIndex,
      follow: true,
    },
    alternates: {
      canonical: canonicalUrl,
      ...(languages ? { languages } : {}),
    },
  };
}

export function buildListingJsonLd(result: ListingQueryResult) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    url: `${LOCALE_PREFIXES[result.locale]}/${result.slugPath}`,
    numberOfItems: result.totalCount,
    itemListElement: result.programs.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Course",
        name: p.title,
        provider: {
          "@type": "CollegeOrUniversity",
          name: p.institution,
        },
        url: `${LOCALE_PREFIXES[result.locale]}/${p.id}`,
      },
    })),
  };
}
