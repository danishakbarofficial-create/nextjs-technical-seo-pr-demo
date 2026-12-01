# Next.js App Router Technical SEO PR Demo

A focused, verifiable **Problem → Data Sizing → Next.js Fix → Automated Verification → Pull Request** workflow tailored for high-URL multi-language marketplace sites (`100k+ URLs`).

## Workflow Demonstrated
1. **Size the Problem in Data (`scripts/analyze-crawl-waste.py`)**: Queries `50,000` CloudFront-style bot access logs in SQLite across `Googlebot`, `OAI-SearchBot`, `GPTBot`, `ClaudeBot`, `PerplexityBot`, and `Bingbot`.
2. **Ship Fixes in Next.js App Router (`lib/seo.ts`, `app/robots.ts`)**:
   - Prevent `hreflang`/canonical mismatches on paginated `?page=2+` and filtered URLs.
   - Enforce deterministic `noindex, follow` rules for thin (`< 3` results), zero-result, and deep pagination (`page > 10`) views.
   - Deduplicate `robots.txt` rules and add explicit AI search vs. training crawler directives.
3. **Verify Before Merge (`scripts/verify-seo-meta.mjs`)**: Automated regression script asserting canonical, `robots`, `hreflang`, JSON-LD, and `robots.txt` behavior against the production Next.js server.

## Quick Start
```bash
npm install
python scripts/analyze-crawl-waste.py --mode after
npm run build
npm run verify:seo
```
