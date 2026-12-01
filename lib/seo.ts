import type { Metadata } from "next";
import { LOCALE_PREFIXES, type ListingQueryResult } from "./programs";

/**
 * BASELINE (v1 - BEFORE FIX):
 * Intentionally mirrors real multi-locale Next.js listing bugs:
 * 1. Emits Page-1 hreflang alternates on ?page=2+ and parameterized URLs (hreflang/canonical mismatch).
 * 2. Keeps thin (< 3 results) and zero-result listing pages indexable ("index, follow").
 * 3. Does not enforce a deep-pagination noindex threshold (page > 10) or strip faceted params from canonicals consistently.
 */
export function buildListingMetadata(result: ListingQueryResult): Metadata {
  const baseUrl = `${LOCALE_PREFIXES[result.locale]}/${result.slugPath}`;
  const canonicalUrl =
    result.page > 1 ? `${baseUrl}?page=${result.page}` : baseUrl;

  const languages: Record<string, string> = {
    "x-default": `${LOCALE_PREFIXES.en}/${result.slugPath}`,
    en: `${LOCALE_PREFIXES.en}/${result.slugPath}`,
    es: `${LOCALE_PREFIXES.es}/${result.slugPath}`,
    "fr-fr": `${LOCALE_PREFIXES["fr-fr"]}/${result.slugPath}`,
  };

  return {
    title:
      result.page > 1
        ? `Page ${result.page} of ${result.totalPages} · ${result.totalCount} Study Programs`
        : `${result.totalCount} Study Programs Abroad`,
    description: `Browse ${result.totalCount} verified university programs across Europe and online.`,
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: canonicalUrl,
      // BUG: Always attaches Page-1 hreflang URLs even when canonicalUrl is ?page=2..N
      languages,
    },
  };
}

export function buildListingJsonLd(result: ListingQueryResult) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    numberOfItems: result.totalCount,
    itemListElement: result.programs.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.title,
      url: `${LOCALE_PREFIXES[result.locale]}/${p.id}`,
    })),
  };
}
