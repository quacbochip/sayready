#!/usr/bin/env python3
"""Adds words to src/lib/dictionary/en-vi.json from the open Skypedia DB.

Input is the JSON written by posthog_top_words.py --out, or a plain list of
words (JSON array, {"words": [...]}, or one word per line). Existing entries
are skipped. On the first run the 45 MB source database downloads into
scripts/dictionary/.cache/ (git-ignored). Words that are not in that database
are looked up on dict.minhqnd.com for a Vietnamese meaning.

Examples:
    python scripts/dictionary/add_words.py clicks.json --min-taps 3
    python scripts/dictionary/add_words.py clicks.json --dry-run
    python scripts/dictionary/add_words.py words.txt --limit 50
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import sqlite3
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from common import (  # noqa: E402
    CACHE_DIR,
    DB_PATH,
    DB_URL,
    POS_MAP,
    USER_AGENT,
    clean_definition,
    fetch_minhqnd_entry,
    good_definition,
    is_valid_word,
    load_dictionary,
    save_dictionary,
    utf8_stdout,
)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Add selected words to src/lib/dictionary/en-vi.json."
    )
    parser.add_argument(
        "input",
        nargs="?",
        help="JSON or text word list. Omit to read words from stdin.",
    )
    parser.add_argument(
        "--min-taps",
        type=int,
        default=1,
        help="Only add words with at least this many taps (input needs taps).",
    )
    parser.add_argument(
        "--limit",
        type=int,
        help="Add at most this many words, in input order.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Show what would be added without writing en-vi.json.",
    )
    parser.add_argument(
        "--no-remote",
        action="store_true",
        help="Do not ask dict.minhqnd.com for words missing from the database.",
    )
    parser.add_argument(
        "--refresh-db",
        action="store_true",
        help="Download the source database again before adding.",
    )
    return parser.parse_args()


def read_input(path: str | None) -> list[dict]:
    if path:
        text = Path(path).read_text(encoding="utf-8-sig")
    else:
        if sys.stdin.isatty():
            print("Give a word list file, for example clicks.json.", file=sys.stderr)
            sys.exit(2)
        text = sys.stdin.read()
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        data = [
            {"word": line.strip()}
            for line in text.splitlines()
            if line.strip() and not line.strip().startswith("#")
        ]
    if isinstance(data, dict):
        data = data.get("words") or data.get("missing") or []
    if not isinstance(data, list):
        print("Input must be a JSON list or one word per line.", file=sys.stderr)
        sys.exit(2)
    items: list[dict] = []
    for item in data:
        if isinstance(item, str):
            items.append({"word": item, "taps": None})
        elif isinstance(item, dict) and item.get("word"):
            taps = item.get("taps")
            try:
                taps = int(taps) if taps is not None else None
            except (TypeError, ValueError):
                taps = None
            items.append({"word": str(item["word"]), "taps": taps})
    return items


def ensure_database(refresh: bool) -> None:
    if DB_PATH.exists() and not refresh:
        return
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    part = DB_PATH.with_suffix(".part")
    print(f"Downloading source database (~45 MB) to {DB_PATH} ...")
    request = urllib.request.Request(DB_URL, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(request, timeout=180) as response, part.open(
            "wb"
        ) as handle:
            shutil.copyfileobj(response, handle)
    except Exception as error:  # noqa: BLE001 - show a clear message for any failure
        part.unlink(missing_ok=True)
        if DB_PATH.exists():
            print(
                f"Download failed ({error}). Using the existing database.",
                file=sys.stderr,
            )
            return
        print(
            "Could not download the source database:\n"
            f"  {error}\n"
            f"Check the network and try again. The file comes from:\n  {DB_URL}",
            file=sys.stderr,
        )
        sys.exit(1)
    part.replace(DB_PATH)


def build_entry(cursor: sqlite3.Cursor, word: str) -> list | None:
    rows = cursor.execute(
        """
        select d.definition, d.pos
        from words w
        join word_definitions wd on wd.word_id = w.id
        join definitions d on d.id = wd.definition_id
        where w.word = ? and w.lang_code = 'en'
        order by wd.id
        """,
        (word,),
    ).fetchall()
    if not rows:
        return None
    ipa_row = cursor.execute(
        """
        select p.ipa from pronunciations p
        join words w on w.id = p.word_id
        where w.word = ? and w.lang_code = 'en'
        order by p.id limit 1
        """,
        (word,),
    ).fetchone()
    ipa = (ipa_row[0] or "").strip() if ipa_row else ""
    if ipa and not ipa.startswith("/"):
        ipa = f"/{ipa.strip('/')}/"

    definitions: list[tuple[str, str]] = []
    seen: set[str] = set()
    for definition, pos in rows:
        text = clean_definition(definition)
        key = text.lower()
        if key in seen:
            continue
        seen.add(key)
        definitions.append((text, POS_MAP.get(pos or "", "") or ""))

    clean = [item for item in definitions if good_definition(item[0])]
    if not clean:
        clean = [item for item in definitions if item[0]][:2]
    if not clean:
        return None

    first = clean[0]
    # A noun sense is usually the main meaning when the source lists a verb first.
    if first[1] == "v":
        noun = next((item for item in clean if item[1] == "n"), None)
        if noun:
            first = noun
    second = None
    for item in clean:
        if item[1] != first[1] and item != first:
            second = item
            break
    parts = [first[0]]
    if second and len(first[0]) + len(second[0]) <= 120:
        parts.append(second[0])
    vi = "; ".join(parts)[:160]
    return [ipa, first[1], vi]


def main() -> None:
    utf8_stdout()
    args = parse_args()
    items = read_input(args.input)

    selected: list[dict] = []
    skipped_before = 0
    for item in items:
        word = item["word"].strip().lower()
        if args.min_taps > 1:
            if item["taps"] is None or item["taps"] < args.min_taps:
                skipped_before += 1
                continue
        selected.append({"word": word, "taps": item["taps"]})
    if args.limit is not None:
        selected = selected[: args.limit]

    dictionary = load_dictionary()
    words: dict = dictionary["words"]

    # Filter out existing and invalid words before touching the database.
    pending: list[str] = []
    skipped_existing = 0
    skipped_invalid = 0
    for item in selected:
        word = item["word"]
        if word in words:
            skipped_existing += 1
            continue
        if not is_valid_word(word):
            skipped_invalid += 1
            continue
        pending.append(word)

    print(
        f"Input words: {len(items)}, after filters: {len(selected)}, "
        f"already in en-vi.json: {skipped_existing}, invalid: {skipped_invalid}, "
        f"to add: {len(pending)}"
    )
    if skipped_before:
        print(f"Below --min-taps: {skipped_before}")

    added: list[tuple[str, list]] = []
    failed: list[tuple[str, str]] = []
    if pending:
        ensure_database(args.refresh_db)
        connection = sqlite3.connect(DB_PATH)
        try:
            cursor = connection.cursor()
            for word in pending:
                entry = build_entry(cursor, word)
                if not entry:
                    entry = None if args.no_remote else fetch_minhqnd_entry(word)
                if not entry:
                    failed.append((word, "not in source database"))
                    continue
                words[word] = entry
                added.append((word, entry))
        finally:
            connection.close()

    if args.dry_run:
        print("Dry run: en-vi.json was not changed.")
    else:
        save_dictionary(dictionary)

    print(f"Added: {len(added)}  Failed: {len(failed)}  Total entries: {len(words)}")
    for word, entry in added:
        ipa, pos, vi = entry
        print(f"ADDED {word} {ipa} [{pos}] {vi}")
    for word, reason in failed:
        print(f"FAILED {word}: {reason}")


if __name__ == "__main__":
    main()
