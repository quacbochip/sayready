#!/usr/bin/env python3
"""Lists the most-tapped word_clicked words that are missing from en-vi.json.

Reads POSTHOG_PERSONAL_API_KEY and (optionally) POSTHOG_PROJECT_ID from the
environment or from .env.local in the project root. The key needs read access
to the PostHog project. No key is printed.

Examples:
    python scripts/dictionary/posthog_top_words.py
    python scripts/dictionary/posthog_top_words.py --days 14 --out clicks.json
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from common import (  # noqa: E402
    ROOT,
    http_json,
    is_covered,
    load_dictionary,
    read_env_local,
    utf8_stdout,
)

DEFAULT_HOST = "https://us.posthog.com"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Find tapped words that are not covered by en-vi.json."
    )
    parser.add_argument(
        "--days",
        type=int,
        default=int(os.environ.get("POSTHOG_CLICK_DAYS", "30")),
        help="How many past days to query. Default: 30.",
    )
    parser.add_argument(
        "--min-taps",
        type=int,
        default=1,
        help="Ignore words with fewer taps than this. Default: 1.",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=40,
        help="How many missing words to print. Default: 40.",
    )
    parser.add_argument(
        "--out",
        metavar="PATH",
        help="Write the missing words as JSON for add_words.py.",
    )
    parser.add_argument(
        "--project",
        help="PostHog project id. Defaults to POSTHOG_PROJECT_ID or the first project.",
    )
    parser.add_argument(
        "--host",
        default=os.environ.get("POSTHOG_API_HOST", DEFAULT_HOST),
        help=f"PostHog app host. Default: {DEFAULT_HOST}.",
    )
    return parser.parse_args()


def resolve_project_id(
    host: str, api_key: str, configured: str | None
) -> str | None:
    if configured:
        return configured
    status, payload, raw = http_json(
        f"{host}/api/projects/?limit=20",
        headers={"Authorization": f"Bearer {api_key}"},
    )
    if status != 200 or not isinstance(payload, dict):
        print(
            f"Could not list PostHog projects (HTTP {status}). "
            "Set POSTHOG_PROJECT_ID in .env.local.",
            file=sys.stderr,
        )
        if raw:
            print(raw[:300], file=sys.stderr)
        return None
    projects = [item for item in payload.get("results") or [] if isinstance(item, dict)]
    if not projects:
        print("No PostHog project is visible to this key.", file=sys.stderr)
        return None
    chosen = next(
        (
            item
            for item in projects
            if "saythi" in str(item.get("name", "")).lower()
            or "sayready" in str(item.get("name", "")).lower()
        ),
        projects[0],
    )
    print(f"Using PostHog project {chosen.get('id')} ({chosen.get('name', '')})")
    return str(chosen.get("id"))


def fetch_taps(host: str, project_id: str, api_key: str, days: int) -> list[list]:
    query = f"""
        SELECT lower(toString(properties.word)) AS word, count() AS taps
        FROM events
        WHERE event = 'word_clicked'
          AND timestamp >= now() - INTERVAL {days} DAY
          AND properties.word IS NOT NULL
        GROUP BY word
        ORDER BY taps DESC
        LIMIT 1000
    """
    status, payload, raw = http_json(
        f"{host}/api/projects/{project_id}/query/",
        method="POST",
        headers={"Authorization": f"Bearer {api_key}"},
        body={"query": {"kind": "HogQLQuery", "query": query}},
    )
    if status != 200 or not isinstance(payload, dict):
        print(f"PostHog query failed (HTTP {status}).", file=sys.stderr)
        if status in (401, 403):
            print(
                "Check the key: it needs read access to this project.",
                file=sys.stderr,
            )
        if raw:
            print(raw[:400], file=sys.stderr)
        sys.exit(1)
    rows = payload.get("results")
    if not isinstance(rows, list):
        print("PostHog returned no result rows.", file=sys.stderr)
        sys.exit(1)
    return rows


def main() -> None:
    utf8_stdout()
    args = parse_args()
    env = read_env_local()
    api_key = os.environ.get("POSTHOG_PERSONAL_API_KEY") or env.get(
        "POSTHOG_PERSONAL_API_KEY"
    )
    if not api_key:
        print(
            "Missing POSTHOG_PERSONAL_API_KEY.\n"
            f"Add it to {ROOT / '.env.local'} (not committed) or set the "
            "environment variable. Create the key in PostHog: "
            "Settings > Personal API keys, with read access to your project.",
            file=sys.stderr,
        )
        sys.exit(2)

    host = args.host.rstrip("/")
    configured_project = (
        args.project
        or os.environ.get("POSTHOG_PROJECT_ID")
        or env.get("POSTHOG_PROJECT_ID")
    )
    project_id = resolve_project_id(host, api_key, configured_project)
    if not project_id:
        sys.exit(1)

    rows = fetch_taps(host, project_id, api_key, args.days)
    taps_by_word: dict[str, int] = {}
    for row in rows:
        if not isinstance(row, list) or len(row) < 2:
            continue
        word = str(row[0] or "").strip().lower()
        if not word:
            continue
        try:
            taps = int(row[1] or 0)
        except (TypeError, ValueError):
            continue
        taps_by_word[word] = taps_by_word.get(word, 0) + taps

    words: dict = load_dictionary()["words"]
    missing: list[dict[str, int | str]] = []
    covered_taps = 0
    missing_taps = 0
    for word, taps in taps_by_word.items():
        if is_covered(word, words):
            covered_taps += taps
        else:
            missing_taps += taps
            if taps >= args.min_taps:
                missing.append({"word": word, "taps": taps})
    missing.sort(key=lambda item: (-int(item["taps"]), str(item["word"])))

    print(f"Last {args.days} days: {len(taps_by_word)} different tapped words")
    print(f"Taps on words already covered: {covered_taps}")
    print(f"Taps on missing words: {missing_taps} ({len(missing)} words)")
    print("\nTop missing words:")
    for index, item in enumerate(missing[: args.limit], start=1):
        print(f"{index:>3}. {int(item['taps']):>6}  {item['word']}")

    if args.out:
        output_path = Path(args.out)
        output_path.write_text(
            json.dumps(missing, ensure_ascii=False, indent=1), encoding="utf-8"
        )
        print(f"\nWrote {len(missing)} missing words to {output_path}")
        print(
            "Next: python scripts/dictionary/add_words.py "
            f"{output_path} --min-taps 3"
        )


if __name__ == "__main__":
    main()
