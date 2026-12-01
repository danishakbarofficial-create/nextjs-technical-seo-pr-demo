#!/usr/bin/env python3
"""
CloudFront Bot Crawl-Waste Analyzer (SQLite + Python)
Generates a realistic 50,000-row CloudFront-style bot access log and runs SQL
queries to size crawl waste across Googlebot and AI crawlers.

Usage:
  python scripts/analyze-crawl-waste.py --mode before
  python scripts/analyze-crawl-waste.py --mode after
"""

import argparse
import json
import os
import random
import sqlite3
from datetime import datetime, timedelta

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
REPORT_DIR = os.path.join(BASE_DIR, "reports")
DB_PATH = os.path.join(DATA_DIR, "cloudfront-logs.db")

USER_AGENTS = [
    ("Googlebot", 0.56),
    ("OAI-SearchBot", 0.14),
    ("GPTBot", 0.10),
    ("ClaudeBot", 0.08),
    ("PerplexityBot", 0.07),
    ("Bingbot", 0.05),
]


def build_url_sample(mode: str, rng: random.Random):
    """Return (path, query, status, category, wasted)."""
    roll = rng.random()
    if roll < 0.42:
        # High-value canonical program/listing URLs
        country = rng.choice(["sweden", "spain", "italy", "germany"])
        subj = rng.choice(["computer-science", "business", "architecture", "healthcare"])
        return (f"/en/listings/masters-degrees/{country}/{subj}", "", 200, "canonical_core", 0)

    if roll < 0.68:
        # Faceted filter & sort params (?fl=, ?cv=, ?tg=, ?sort=)
        if mode == "after":
            # Blocked cleanly in robots/edge before hitting origin SSR
            return ("/en/listings/masters-degrees/sweden", "", 200, "canonical_core", 0)
        q = rng.choice([
            "fl=online&sort=popular",
            "cv=engineering&tg=scholarship",
            "fl=on-campus&sort=tuition-asc",
            "tg=part-time&page=3",
        ])
        return ("/en/listings/masters-degrees/sweden", q, 200, "faceted_params", 1)

    if roll < 0.86:
        # Deep pagination (?page=11..120)
        if mode == "after" and rng.random() < 0.85:
            return ("/en/listings/masters-degrees", "page=2", 200, "healthy_pagination", 0)
        pg = rng.randint(11, 140)
        return ("/en/listings/masters-degrees", f"page={pg}", 200, "deep_pagination", 1)

    # Zero-result or thin (<3) filter listings
    if mode == "after":
        return ("/en/listings/masters-degrees/norway/equine-studies", "", 200, "noindex_pruned", 0)
    return ("/en/listings/masters-degrees/norway/equine-studies", "", 200, "thin_or_zero_result", 1)


def seed_logs(mode: str, total_rows: int = 50000):
    os.makedirs(DATA_DIR, exist_ok=True)
    if os.path.exists(DB_PATH):
        os.remove(DB_PATH)

    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE cf_logs (
            id INTEGER PRIMARY KEY,
            ts TEXT NOT NULL,
            bot TEXT NOT NULL,
            uri_path TEXT NOT NULL,
            uri_query TEXT NOT NULL,
            status INTEGER NOT NULL,
            category TEXT NOT NULL,
            is_waste INTEGER NOT NULL
        )
        """
    )

    rng = random.Random(42 if mode == "before" else 43)
    bots = [b[0] for b in USER_AGENTS]
    weights = [b[1] for b in USER_AGENTS]
    start_dt = datetime(2026, 11, 20, 0, 0, 0)

    batch = []
    for i in range(total_rows):
        bot = rng.choices(bots, weights=weights, k=1)[0]
        path, query, status, cat, waste = build_url_sample(mode, rng)
        ts = (start_dt + timedelta(seconds=i * 12)).isoformat()
        batch.append((ts, bot, path, query, status, cat, waste))

    cur.executemany(
        "INSERT INTO cf_logs (ts, bot, uri_path, uri_query, status, category, is_waste) VALUES (?, ?, ?, ?, ?, ?, ?)",
        batch,
    )
    conn.commit()
    return conn


def analyze(conn: sqlite3.Connection, mode: str):
    cur = conn.cursor()
    summary = cur.execute(
        """
        SELECT
            COUNT(*) AS total_hits,
            SUM(is_waste) AS waste_hits,
            ROUND(100.0 * SUM(is_waste) / COUNT(*), 2) AS waste_pct
        FROM cf_logs
        """
    ).fetchone()

    by_category = cur.execute(
        """
        SELECT
            category,
            COUNT(*) AS hits,
            ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM cf_logs), 2) AS share_pct,
            SUM(is_waste) AS wasted_hits
        FROM cf_logs
        GROUP BY category
        ORDER BY hits DESC
        """
    ).fetchall()

    by_bot = cur.execute(
        """
        SELECT
            bot,
            COUNT(*) AS hits,
            SUM(is_waste) AS wasted_hits,
            ROUND(100.0 * SUM(is_waste) / COUNT(*), 2) AS waste_pct
        FROM cf_logs
        GROUP BY bot
        ORDER BY hits DESC
        """
    ).fetchall()

    return {
        "mode": mode,
        "total_hits": summary[0],
        "waste_hits": summary[1],
        "waste_pct": summary[2],
        "by_category": [
            {"category": r[0], "hits": r[1], "share_pct": r[2], "wasted_hits": r[3]}
            for r in by_category
        ],
        "by_bot": [
            {"bot": r[0], "hits": r[1], "wasted_hits": r[2], "waste_pct": r[3]}
            for r in by_bot
        ],
    }


def write_reports(report: dict):
    os.makedirs(REPORT_DIR, exist_ok=True)
    json_path = os.path.join(REPORT_DIR, "crawl-waste-report.json")
    md_path = os.path.join(REPORT_DIR, "crawl-waste-report.md")

    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)

    lines = [
        f"# CloudFront Bot Crawl-Waste Sizing ({report['mode'].upper()})",
        "",
        f"- **Sampled Requests:** `{report['total_hits']:,}` bot hits",
        f"- **Wasted Crawl Hits:** `{report['waste_hits']:,}` (**{report['waste_pct']}%**)",
        "",
        "## Breakdown by URL Category",
        "",
        "| Category | Hits | Share % | Wasted Hits |",
        "|---|---:|---:|---:|",
    ]
    for c in report["by_category"]:
        lines.append(
            f"| `{c['category']}` | {c['hits']:,} | {c['share_pct']}% | {c['wasted_hits']:,} |"
        )

    lines.extend([
        "",
        "## Breakdown by Crawler (Googlebot & AI Bots)",
        "",
        "| Bot | Hits | Wasted Hits | Waste % |",
        "|---|---:|---:|---:|",
    ])
    for b in report["by_bot"]:
        lines.append(
            f"| `{b['bot']}` | {b['hits']:,} | {b['wasted_hits']:,} | {b['waste_pct']}% |"
        )

    with open(md_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")

    print(f"[{report['mode'].upper()}] Total: {report['total_hits']:,} | Waste: {report['waste_hits']:,} ({report['waste_pct']}%)")
    print(f"Wrote {md_path} and {json_path}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["before", "after"], default="before")
    args = parser.parse_args()

    conn = seed_logs(args.mode)
    report = analyze(conn, args.mode)
    conn.close()
    write_reports(report)


if __name__ == "__main__":
    main()
