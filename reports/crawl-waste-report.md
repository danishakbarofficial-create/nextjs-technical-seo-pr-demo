# CloudFront Bot Crawl-Waste Sizing (AFTER)

- **Sampled Requests:** `50,000` bot hits
- **Wasted Crawl Hits:** `1,319` (**2.64%**)

## Breakdown by URL Category

| Category | Hits | Share % | Wasted Hits |
|---|---:|---:|---:|
| `canonical_core` | 34,015 | 68.03% | 0 |
| `healthy_pagination` | 7,604 | 15.21% | 0 |
| `noindex_pruned` | 7,062 | 14.12% | 0 |
| `deep_pagination` | 1,319 | 2.64% | 1,319 |

## Breakdown by Crawler (Googlebot & AI Bots)

| Bot | Hits | Wasted Hits | Waste % |
|---|---:|---:|---:|
| `Googlebot` | 28,139 | 737 | 2.62% |
| `OAI-SearchBot` | 6,971 | 193 | 2.77% |
| `GPTBot` | 5,030 | 128 | 2.54% |
| `ClaudeBot` | 3,928 | 97 | 2.47% |
| `PerplexityBot` | 3,425 | 94 | 2.74% |
| `Bingbot` | 2,507 | 70 | 2.79% |
