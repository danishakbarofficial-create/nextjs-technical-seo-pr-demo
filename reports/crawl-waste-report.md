# CloudFront Bot Crawl-Waste Sizing (BEFORE)

- **Sampled Requests:** `50,000` bot hits
- **Wasted Crawl Hits:** `29,101` (**58.2%**)

## Breakdown by URL Category

| Category | Hits | Share % | Wasted Hits |
|---|---:|---:|---:|
| `canonical_core` | 20,899 | 41.8% | 0 |
| `faceted_params` | 13,004 | 26.01% | 13,004 |
| `deep_pagination` | 9,111 | 18.22% | 9,111 |
| `thin_or_zero_result` | 6,986 | 13.97% | 6,986 |

## Breakdown by Crawler (Googlebot & AI Bots)

| Bot | Hits | Wasted Hits | Waste % |
|---|---:|---:|---:|
| `Googlebot` | 28,072 | 16,425 | 58.51% |
| `OAI-SearchBot` | 6,956 | 4,021 | 57.81% |
| `GPTBot` | 4,930 | 2,873 | 58.28% |
| `ClaudeBot` | 4,035 | 2,306 | 57.15% |
| `PerplexityBot` | 3,485 | 2,003 | 57.47% |
| `Bingbot` | 2,522 | 1,473 | 58.41% |
