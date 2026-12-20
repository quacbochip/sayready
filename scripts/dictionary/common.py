"""Shared helpers for the SayThi dictionary tools.

Used by posthog_top_words.py and add_words.py. Standard library only.
"""

from __future__ import annotations

import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DICT_PATH = ROOT / "src" / "lib" / "dictionary" / "en-vi.json"
ENV_PATH = ROOT / ".env.local"
CACHE_DIR = Path(__file__).resolve().parent / ".cache"
DB_PATH = CACHE_DIR / "dictionary.db"
DB_URL = (
    "https://raw.githubusercontent.com/skypediacode/"
    "english-vietnamese-dictionary/main/dictionary_en_vi.db"
)
MINHQND_URL = "https://dict.minhqnd.com/api/v1/lookup"
USER_AGENT = "saythi-dict-tool/1.0"

POS_MAP = {
    "N": "n",
    "V": "v",
    "A": "adj",
    "D": "adv",
    "E": "prep",
    "adv": "adv",
    "adj": "adj",
    "phrase": "phr",
    "abbrev": "abbr",
    "prefix": "prefix",
}

VI_POS = {
    "danh từ": "n",
    "động từ": "v",
    "tính từ": "adj",
    "trạng từ": "adv",
    "giới từ": "prep",
    "thán từ": "interj",
    "liên từ": "conj",
    "đại từ": "pron",
}

# Keep this list in sync with IRREGULAR in src/lib/dictionary/index.ts.
IRREGULAR = {
    "was": "be", "were": "be", "been": "be", "am": "be", "is": "be", "are": "be",
    "went": "go", "gone": "go", "did": "do", "done": "do", "has": "have", "had": "have",
    "children": "child", "men": "man", "women": "woman", "feet": "foot", "teeth": "tooth",
    "better": "good", "best": "good", "worse": "bad", "worst": "bad",
    "more": "many", "most": "many", "less": "little", "least": "little",
    "people": "people", "felt": "feel", "written": "write", "wrote": "write",
    "gave": "give", "given": "give", "taken": "take", "took": "take",
    "spoken": "speak", "spoke": "speak", "bought": "buy", "brought": "bring",
    "thought": "think", "taught": "teach", "caught": "catch", "found": "find",
    "left": "leave", "lost": "lose", "paid": "pay", "said": "say", "sold": "sell",
    "sent": "send", "spent": "spend", "built": "build", "made": "make",
    "knew": "know", "known": "know", "grew": "grow", "grown": "grow",
    "ran": "run", "came": "come", "began": "begin", "begun": "begin",
    "ate": "eat", "eaten": "eat", "fell": "fall", "fallen": "fall",
    "saw": "see", "seen": "see", "chose": "choose", "chosen": "choose",
    "drove": "drive", "driven": "drive", "wore": "wear", "worn": "wear",
    "won": "win",
}

WORD_PATTERN = re.compile(r"[a-z][a-z'-]*")


def utf8_stdout() -> None:
    """Avoid Unicode errors on Windows terminals."""
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")


def read_env_local() -> dict[str, str]:
    """Reads simple KEY=VALUE lines from .env.local. Missing file gives {}."""
    values: dict[str, str] = {}
    if not ENV_PATH.exists():
        return values
    for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key:
            values[key] = value
    return values


def http_json(
    url: str,
    *,
    method: str = "GET",
    headers: dict[str, str] | None = None,
    body: object | None = None,
    timeout: float = 20,
) -> tuple[int, object | None, str]:
    """Returns (status, parsed JSON or None, raw text). Never raises HTTP errors."""
    data = None
    request_headers = {"User-Agent": USER_AGENT, "Accept": "application/json"}
    if headers:
        request_headers.update(headers)
    if body is not None:
        data = json.dumps(body).encode("utf-8")
        request_headers.setdefault("Content-Type", "application/json")
    request = urllib.request.Request(
        url, data=data, headers=request_headers, method=method
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            raw = response.read().decode("utf-8", errors="replace")
            status = response.status
    except urllib.error.HTTPError as error:
        raw = error.read().decode("utf-8", errors="replace")
        status = error.code
    except (urllib.error.URLError, TimeoutError, OSError) as error:
        return 0, None, str(error)
    try:
        parsed = json.loads(raw) if raw else None
    except json.JSONDecodeError:
        parsed = None
    return status, parsed, raw


def load_dictionary() -> dict:
    with DICT_PATH.open(encoding="utf-8") as handle:
        return json.load(handle)


def save_dictionary(dictionary: dict) -> None:
    with DICT_PATH.open("w", encoding="utf-8") as handle:
        json.dump(dictionary, handle, ensure_ascii=False, separators=(",", ":"))


def candidate_words(raw: str) -> list[str]:
    """Base forms to try for a word. Mirrors candidateWords in the app."""
    word = re.sub(r"^[^a-z]+|[^a-z]+$", "", raw.lower())
    if not word:
        return []
    out: list[str] = []

    def add(value: str) -> None:
        if len(value) >= 2 and value not in out:
            out.append(value)

    add(word)
    if word in IRREGULAR:
        add(IRREGULAR[word])
    if word.endswith("ies") and len(word) > 4:
        add(word[:-3] + "y")
    if word.endswith("es") and len(word) > 3:
        add(word[:-2])
    if word.endswith("s") and not word.endswith("ss") and len(word) > 3:
        add(word[:-1])
    if word.endswith("ied") and len(word) > 4:
        add(word[:-3] + "y")
    if word.endswith("ed") and len(word) > 3:
        stem = word[:-2]
        add(stem)
        add(word[:-1])
        if len(stem) > 2 and stem[-1] == stem[-2]:
            add(stem[:-1])
    if word.endswith("ing") and len(word) > 4:
        stem = word[:-3]
        add(stem)
        add(stem + "e")
        if len(stem) > 2 and stem[-1] == stem[-2]:
            add(stem[:-1])
    if word.endswith("ly") and len(word) > 4:
        add(word[:-2])
    if word.endswith("ier") and len(word) > 4:
        add(word[:-3] + "y")
    if word.endswith("iest") and len(word) > 5:
        add(word[:-4] + "y")
    if word.endswith("est") and len(word) > 5:
        add(word[:-3])
    if word.endswith("er") and len(word) > 4:
        add(word[:-2])
    return out


def is_covered(raw: str, words: dict) -> bool:
    return any(candidate in words for candidate in candidate_words(raw))


def clean_definition(text: str) -> str:
    return re.sub(r"\s+", " ", text or "").strip().rstrip(".")


def good_definition(text: str) -> bool:
    if not text or "(" in text or "[" in text:
        return False
    return 2 <= len(text) <= 90


def http_get_json(url: str, timeout: float = 20) -> object | None:
    status, parsed, _ = http_json(url, timeout=timeout)
    return parsed if 200 <= status < 300 else None


def fetch_minhqnd_entry(word: str) -> list | None:
    """Vietnamese meaning and IPA from dict.minhqnd.com, if available."""
    raw = http_get_json(
        f"{MINHQND_URL}?word={urllib.parse.quote(word)}&lang=en&def_lang=vi"
    )
    if not isinstance(raw, dict) or raw.get("exists") is False:
        return None
    results = raw.get("results")
    if not isinstance(results, list):
        return None
    first = next((item for item in results if isinstance(item, dict)), None)
    if not first:
        return None
    ipa = ""
    for item in first.get("pronunciations") or []:
        if isinstance(item, dict):
            value = str(item.get("ipa") or "").strip()
            if value.startswith("/"):
                ipa = value
                break
    senses: list[str] = []
    pos = ""
    for item in first.get("meanings") or []:
        if not isinstance(item, dict):
            continue
        lang = str(item.get("definition_lang") or "").lower()
        if lang and lang != "vi":
            continue
        definition = clean_definition(str(item.get("definition") or ""))
        if not good_definition(definition):
            continue
        if definition.lower() in (sense.lower() for sense in senses):
            continue
        senses.append(definition)
        if not pos:
            pos = VI_POS.get(str(item.get("pos") or "").lower(), "")
        if len(senses) == 2:
            break
    if not senses:
        return None
    return [ipa, pos, "; ".join(senses)[:160]]


def is_valid_word(word: str) -> bool:
    return bool(WORD_PATTERN.fullmatch(word))
