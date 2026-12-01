import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";

const PORT = 3099;
const BASE = `http://127.0.0.1:${PORT}`;

async function waitForServer(timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE}/`);
      if (res.ok) return;
    } catch {
      // Wait for boot
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Next.js server did not respond within ${timeoutMs}ms`);
}

function extractMeta(html, name) {
  const re = new RegExp(`<meta[^>]+name=["']${name}["'][^>]*content=["']([^"']+)["']`, "i");
  const m = html.match(re);
  if (m) return m[1];
  const rev = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*name=["']${name}["']`, "i");
  return html.match(rev)?.[1] ?? null;
}

function extractCanonical(html) {
  const re = /<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i;
  return html.match(re)?.[1] ?? null;
}

function countHreflangs(html) {
  return (html.match(/hrefLang=/gi) || []).length;
}

async function run() {
  const nextBin = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
  const srv = spawn(process.execPath, [nextBin, "start", "-p", String(PORT), "-H", "127.0.0.1"], {
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    await waitForServer();

    const tests = [
      {
        name: "1. Clean Page 1 indexable + hreflang alternates + JSON-LD",
        path: "/en/listings/masters-degrees",
        check: (html) => {
          assert.equal(extractMeta(html, "robots"), "index, follow");
          assert.equal(extractCanonical(html), "https://example-edu.com/en/listings/masters-degrees");
          assert.ok(countHreflangs(html) >= 4, "Expected hreflang alternates on Page 1");
          assert.ok(html.includes('"@type":"ItemList"') || html.includes('"@type": "ItemList"'));
        },
      },
      {
        name: "2. Paginated Page 2 self-canonical WITHOUT mismatched Page-1 hreflang",
        path: "/en/listings/masters-degrees?page=2",
        check: (html) => {
          assert.equal(extractMeta(html, "robots"), "index, follow");
          assert.equal(
            extractCanonical(html),
            "https://example-edu.com/en/listings/masters-degrees?page=2"
          );
          assert.equal(countHreflangs(html), 0, "Paginated URLs must NOT emit Page-1 hreflang");
        },
      },
      {
        name: "3. Deep Pagination (?page=11) enforces noindex, follow",
        path: "/en/listings/masters-degrees?page=11",
        check: (html) => {
          assert.equal(extractMeta(html, "robots"), "noindex, follow");
          assert.equal(countHreflangs(html), 0);
        },
      },
      {
        name: "4. Zero-result / thin listing enforces noindex, follow",
        path: "/en/listings/masters-degrees/equine-studies",
        check: (html) => {
          assert.equal(extractMeta(html, "robots"), "noindex, follow");
          assert.equal(countHreflangs(html), 0);
        },
      },
      {
        name: "5. Parameterized facet URL (?fl=online) enforces noindex + stripped canonical",
        path: "/en/listings/masters-degrees/sweden?fl=online",
        check: (html) => {
          assert.equal(extractMeta(html, "robots"), "noindex, follow");
          assert.equal(
            extractCanonical(html),
            "https://example-edu.com/en/listings/masters-degrees/sweden"
          );
          assert.equal(countHreflangs(html), 0);
        },
      },
    ];

    for (const t of tests) {
      const res = await fetch(`${BASE}${t.path}`);
      assert.equal(res.status, 200, `${t.name} failed HTTP 200`);
      const html = await res.text();
      t.check(html);
      console.log(`PASS: ${t.name}`);
    }

    // 6. Verify /robots.txt
    const robotsRes = await fetch(`${BASE}/robots.txt`);
    assert.equal(robotsRes.status, 200);
    const robotsTxt = await robotsRes.text();
    assert.ok(robotsTxt.includes("OAI-SearchBot"), "Missing OAI-SearchBot directive");
    assert.ok(robotsTxt.includes("PerplexityBot"), "Missing PerplexityBot directive");
    assert.ok(robotsTxt.includes("GPTBot"), "Missing GPTBot directive");
    assert.ok(robotsTxt.includes("ClaudeBot"), "Missing ClaudeBot directive");
    assert.ok(robotsTxt.includes("Disallow: /*?sort="), "Missing sort parameter disallow");
    assert.ok(!robotsTxt.includes("MegaIndex.ru/2.0"), "Duplicate MegaIndex rule still present");
    console.log("PASS: 6. robots.txt AI crawler & crawl-waste directives verified");

    console.log("\nALL 6 TECHNICAL SEO REGRESSION CHECKS PASSED.");
  } finally {
    srv.kill();
  }
}

run().catch((err) => {
  console.error("SEO VERIFICATION FAILED:", err);
  process.exit(1);
});
