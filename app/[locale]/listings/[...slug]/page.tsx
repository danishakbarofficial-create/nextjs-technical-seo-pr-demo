import type { Metadata } from "next";
import { queryListing } from "@/lib/programs";
import { buildListingJsonLd, buildListingMetadata } from "@/lib/seo";

interface PageProps {
  params: Promise<{ locale: string; slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const query = await searchParams;
  const result = queryListing(locale, slug, query);
  return buildListingMetadata(result);
}

export default async function ListingPage({ params, searchParams }: PageProps) {
  const { locale, slug } = await params;
  const query = await searchParams;
  const result = queryListing(locale, slug, query);
  const jsonLd = buildListingJsonLd(result);

  return (
    <main>
      <h1>
        {result.slugPath} ({result.totalCount} programs) — Page {result.page} of{" "}
        {result.totalPages}
      </h1>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {result.programs.length === 0 ? (
        <p>No programs match this filter combination.</p>
      ) : (
        <ul>
          {result.programs.map((program) => (
            <li key={program.id}>
              <strong>{program.title}</strong> — {program.institution} ({program.country},{" "}
              {program.format})
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
