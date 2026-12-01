export type SupportedLocale = "en" | "es" | "fr-fr";

export interface Program {
  id: string;
  title: string;
  institution: string;
  country: string;
  degree: "masters" | "bachelors";
  subject: string;
  format: "on-campus" | "online" | "hybrid";
  tuitionEur: number;
}

export interface ListingQueryResult {
  programs: Program[];
  totalCount: number;
  page: number;
  totalPages: number;
  locale: SupportedLocale;
  slugPath: string;
  hasFilterParams: boolean;
}

export const LOCALE_PREFIXES: Record<SupportedLocale, string> = {
  en: "https://example-edu.com/en/listings",
  es: "https://example-edu.com/es/listings",
  "fr-fr": "https://example-edu.com/fr-fr/listings",
};

const SEED_PROGRAMS: Program[] = [
  {
    id: "prog-101",
    title: "MSc in Computer Science & AI Systems",
    institution: "KTH Royal Institute of Technology",
    country: "sweden",
    degree: "masters",
    subject: "computer-science",
    format: "on-campus",
    tuitionEur: 15500,
  },
  {
    id: "prog-102",
    title: "MSc in Machine Learning & Data Engineering",
    institution: "Uppsala University",
    country: "sweden",
    degree: "masters",
    subject: "computer-science",
    format: "on-campus",
    tuitionEur: 14500,
  },
  {
    id: "prog-103",
    title: "MSc in Software Engineering of Distributed Systems",
    institution: "Chalmers University of Technology",
    country: "sweden",
    degree: "masters",
    subject: "computer-science",
    format: "hybrid",
    tuitionEur: 16000,
  },
  {
    id: "prog-104",
    title: "Online MSc in Applied Data Science",
    institution: "Linkoping University",
    country: "sweden",
    degree: "masters",
    subject: "computer-science",
    format: "online",
    tuitionEur: 12000,
  },
  {
    id: "prog-105",
    title: "MSc in Cybersecurity & Cloud Architecture",
    institution: "Lund University",
    country: "sweden",
    degree: "masters",
    subject: "computer-science",
    format: "on-campus",
    tuitionEur: 15000,
  },
  {
    id: "prog-106",
    title: "MSc in Financial Computing",
    institution: "Stockholm University",
    country: "sweden",
    degree: "masters",
    subject: "computer-science",
    format: "on-campus",
    tuitionEur: 13800,
  },
  {
    id: "prog-107",
    title: "MBA in International Technology Management",
    institution: "ESADE Business School",
    country: "spain",
    degree: "masters",
    subject: "business",
    format: "on-campus",
    tuitionEur: 32000,
  },
  {
    id: "prog-108",
    title: "MSc in Sustainable Architecture",
    institution: "Politecnico di Milano",
    country: "italy",
    degree: "masters",
    subject: "architecture",
    format: "on-campus",
    tuitionEur: 4200,
  },
  {
    id: "prog-109",
    title: "Online MSc in Digital Healthcare",
    institution: "Karolinska Institutet",
    country: "sweden",
    degree: "masters",
    subject: "healthcare",
    format: "online",
    tuitionEur: 14000,
  },
  {
    id: "prog-110",
    title: "BSc in Computer Science",
    institution: "Linnaeus University",
    country: "sweden",
    degree: "bachelors",
    subject: "computer-science",
    format: "on-campus",
    tuitionEur: 11500,
  },
];

export function queryListing(
  locale: string,
  slug: string[],
  searchParams: Record<string, string | string[] | undefined>
): ListingQueryResult {
  const safeLocale: SupportedLocale =
    locale === "es" || locale === "fr-fr" ? locale : "en";
  const slugPath = slug.join("/");
  const pageRaw = Number(searchParams.page ?? "1");
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;

  const fl = typeof searchParams.fl === "string" ? searchParams.fl : undefined;
  const cv = typeof searchParams.cv === "string" ? searchParams.cv : undefined;
  const tg = typeof searchParams.tg === "string" ? searchParams.tg : undefined;
  const sort = typeof searchParams.sort === "string" ? searchParams.sort : undefined;
  const hasFilterParams = Boolean(fl || cv || tg || sort);

  // Match slug segments against degree / subject / country
  let matched = SEED_PROGRAMS.filter((p) => {
    for (const part of slug) {
      if (part === "masters-degrees" && p.degree !== "masters") return false;
      if (part === "bachelors-degrees" && p.degree !== "bachelors") return false;
      if (
        ["sweden", "spain", "italy", "norway"].includes(part) &&
        p.country !== part
      ) {
        return false;
      }
      if (
        ["computer-science", "business", "architecture", "healthcare", "equine-studies"].includes(
          part
        ) &&
        p.subject !== part
      ) {
        return false;
      }
    }
    if (fl && p.format !== fl) return false;
    return true;
  });

  // Simulate multi-page catalog for top-level /masters-degrees
  const isBroadCatalog = slugPath === "masters-degrees" && !fl;
  const perPage = 2;
  const totalCount = isBroadCatalog ? 1400 : matched.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / perPage));

  if (sort === "tuition-asc") {
    matched = [...matched].sort((a, b) => a.tuitionEur - b.tuitionEur);
  }

  const start = ((page - 1) * perPage) % Math.max(1, matched.length);
  const paged = matched.length > 0 ? matched.slice(start, start + perPage) : [];

  return {
    programs: paged,
    totalCount,
    page,
    totalPages,
    locale: safeLocale,
    slugPath,
    hasFilterParams,
  };
}
