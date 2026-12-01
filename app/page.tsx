import Link from "next/link";

export default function HomePage() {
  return (
    <main>
      <h1>Next.js App Router Technical SEO PR Demo</h1>
      <p>
        Built to demonstrate Problem → Data Sizing → Next.js Fix → Automated Verification → PR.
      </p>
      <ul>
        <li>
          <Link href="/en/listings/masters-degrees">
            /en/listings/masters-degrees (Page 1 — Canonical Indexable)
          </Link>
        </li>
        <li>
          <Link href="/en/listings/masters-degrees?page=2">
            /en/listings/masters-degrees?page=2 (Pagination Hreflang Check)
          </Link>
        </li>
        <li>
          <Link href="/en/listings/masters-degrees?page=11">
            /en/listings/masters-degrees?page=11 (Deep Pagination Noindex Check)
          </Link>
        </li>
        <li>
          <Link href="/en/listings/masters-degrees/equine-studies">
            /en/listings/masters-degrees/equine-studies (Zero-Result Listing Check)
          </Link>
        </li>
      </ul>
    </main>
  );
}
