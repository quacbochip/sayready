# Dictionary tools

Two small Python 3 scripts (standard library only) that keep
`src/lib/dictionary/en-vi.json` in sync with learner behaviour.

- `posthog_top_words.py` asks PostHog for `word_clicked` counts and lists
  tapped words that `en-vi.json` does not cover (exact word or base form).
- `add_words.py` adds selected words from the open Skypedia English-Vietnamese
  database (`scripts/dictionary/.cache/dictionary.db`, downloaded on first use,
  git-ignored). Words missing there are looked up on `dict.minhqnd.com`.

Base-form rules in `common.py` match `candidateWords` in
`src/lib/dictionary/index.ts`. Update both together.

## Setup

Create a PostHog personal API key with read access to your project
(PostHog: Settings > Personal API keys) and put it in `.env.local`:

```
POSTHOG_PERSONAL_API_KEY=phx_...
POSTHOG_PROJECT_ID=12345
```

`POSTHOG_PROJECT_ID` is optional. Without it the script picks the first
visible project, preferring one named SayThi or SayReady. `.env.local` is not
committed. The scripts never print the key.

## Find missing words

```bash
python scripts/dictionary/posthog_top_words.py
python scripts/dictionary/posthog_top_words.py --days 14 --min-taps 2 --out clicks.json
```

Options: `--days` (default 30), `--min-taps` (default 1), `--limit`
(default 40 printed), `--out PATH`, `--project`, `--host`.
`--host` defaults to `https://us.posthog.com`; override with `POSTHOG_API_HOST`
if your project is on the EU cloud (`https://eu.posthog.com`).

## Add words

```bash
# Preview only, nothing is written
python scripts/dictionary/add_words.py clicks.json --min-taps 3 --dry-run

# Write the top 30 missing words with at least 3 taps
python scripts/dictionary/add_words.py clicks.json --min-taps 3 --limit 30
```

Input can be the JSON file from `--out`, a JSON array of words, or a text file
with one word per line (or stdin). Options: `--min-taps`, `--limit`,
`--dry-run`, `--no-remote`, `--refresh-db`.

The script prints each added word with its IPA and Vietnamese meaning. Read
the list before you commit: check that new senses make sense, and check that no
word was added twice under a base form that already exists.

## After adding

1. Run `python scripts/dictionary/posthog_top_words.py` again. The count of
   missing words should drop.
2. Check the app: `bun run lint`, `./node_modules/.bin/tsc --noEmit`.
3. Commit `src/lib/dictionary/en-vi.json` on `main`.

## When to rerun

Run the pair every few weeks, or when you change report feedback text. Words
with one tap are often typos or names; `--min-taps 2` or `3` keeps the file
useful.
