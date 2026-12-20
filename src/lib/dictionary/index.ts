/**
 * Click-a-word dictionary lookup.
 *
 * Order: bundled local dictionary -> free Vietnamese dictionary API
 * (dict.minhqnd.com) -> Free Dictionary API (English definitions + audio).
 * Every lookup is cached in localStorage. Failures never throw: the popup
 * still shows the word and a Listen button.
 */

export interface DictionaryEntry {
  /** Headword or matched base form, lowercase. */
  word: string;
  ipa: string | null;
  pos: string | null;
  /** Vietnamese meanings, 1-2 short senses. */
  senses: string[];
  /** English definitions, used only when no Vietnamese meaning exists. */
  english: string[];
  /** Human recording when one is available. */
  audioUrl: string | null;
  source: "local" | "api" | "english" | "none";
}

interface RawDictionaryFile {
  v: number;
  source: string;
  words: Record<string, [string, string, string]>;
}

const CACHE_PREFIX = "saythi:v1:word:";
const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 6000;

const memoryCache = new Map<string, DictionaryEntry>();
let localFilePromise: Promise<RawDictionaryFile | null> | null = null;

const IRREGULAR: Record<string, string> = {
  was: "be",
  were: "be",
  been: "be",
  am: "be",
  is: "be",
  are: "be",
  went: "go",
  gone: "go",
  did: "do",
  done: "do",
  has: "have",
  had: "have",
  children: "child",
  men: "man",
  women: "woman",
  feet: "foot",
  teeth: "tooth",
  better: "good",
  best: "good",
  worse: "bad",
  worst: "bad",
  more: "many",
  most: "many",
  less: "little",
  least: "little",
  people: "people",
  felt: "feel",
  written: "write",
  wrote: "write",
  gave: "give",
  given: "give",
  taken: "take",
  took: "take",
  spoken: "speak",
  spoke: "speak",
  bought: "buy",
  brought: "bring",
  thought: "think",
  taught: "teach",
  caught: "catch",
  found: "find",
  left: "leave",
  lost: "lose",
  paid: "pay",
  said: "say",
  sold: "sell",
  sent: "send",
  spent: "spend",
  built: "build",
  made: "make",
  knew: "know",
  known: "know",
  grew: "grow",
  grown: "grow",
  ran: "run",
  came: "come",
  began: "begin",
  begun: "begin",
  ate: "eat",
  eaten: "eat",
  fell: "fall",
  fallen: "fall",
  saw: "see",
  seen: "see",
  chose: "choose",
  chosen: "choose",
  drove: "drive",
  driven: "drive",
  wore: "wear",
  worn: "wear",
  won: "win",
};

/** Normalizes a clicked token and builds the list of forms to try. */
export function candidateWords(raw: string): string[] {
  const word = raw.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, "");
  if (!word) return [];
  const out: string[] = [];
  const add = (value: string) => {
    if (value.length >= 2 && !out.includes(value)) out.push(value);
  };
  add(word);
  const irregular = IRREGULAR[word];
  if (irregular) add(irregular);
  if (word.endsWith("ies") && word.length > 4) {
    add(`${word.slice(0, -3)}y`);
  }
  if (word.endsWith("es") && word.length > 3) add(word.slice(0, -2));
  if (word.endsWith("s") && !word.endsWith("ss") && word.length > 3) {
    add(word.slice(0, -1));
  }
  if (word.endsWith("ied") && word.length > 4) {
    add(`${word.slice(0, -3)}y`);
  }
  if (word.endsWith("ed") && word.length > 3) {
    const stem = word.slice(0, -2);
    add(stem);
    add(word.slice(0, -1));
    if (stem.length > 2 && stem.at(-1) === stem.at(-2)) {
      add(stem.slice(0, -1));
    }
  }
  if (word.endsWith("ing") && word.length > 4) {
    const stem = word.slice(0, -3);
    add(stem);
    add(`${stem}e`);
    if (stem.length > 2 && stem.at(-1) === stem.at(-2)) {
      add(stem.slice(0, -1));
    }
  }
  if (word.endsWith("ly") && word.length > 4) add(word.slice(0, -2));
  if (word.endsWith("ier") && word.length > 4) add(`${word.slice(0, -3)}y`);
  if (word.endsWith("iest") && word.length > 5) add(`${word.slice(0, -4)}y`);
  if (word.endsWith("est") && word.length > 5) add(word.slice(0, -3));
  if (word.endsWith("er") && word.length > 4) add(word.slice(0, -2));
  return out;
}

function readCache(word: string): DictionaryEntry | null {
  if (typeof window === "undefined") return null;
  const hit = memoryCache.get(word);
  if (hit) return hit;
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${word}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      at?: number;
      entry?: DictionaryEntry;
    };
    if (!parsed.entry || !parsed.at) return null;
    if (Date.now() - parsed.at > CACHE_TTL_MS) return null;
    memoryCache.set(word, parsed.entry);
    return parsed.entry;
  } catch {
    return null;
  }
}

function writeCache(word: string, entry: DictionaryEntry): void {
  memoryCache.set(word, entry);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${CACHE_PREFIX}${word}`,
      JSON.stringify({ at: Date.now(), entry }),
    );
  } catch {
    // Storage may be full or blocked. The memory cache still works.
  }
}

async function loadLocalFile(): Promise<RawDictionaryFile | null> {
  if (!localFilePromise) {
    localFilePromise = import("./en-vi.json")
      .then((mod) => (mod.default ?? mod) as unknown as RawDictionaryFile)
      .catch(() => {
        localFilePromise = null;
        return null;
      });
  }
  return localFilePromise;
}

function entryFromLocal(
  raw: string,
  data: RawDictionaryFile,
): DictionaryEntry | null {
  const words = data.words;
  for (const candidate of candidateWords(raw)) {
    const row = words[candidate];
    if (!row) continue;
    const [ipa, pos, vi] = row;
    const senses = vi
      .split("; ")
      .map((sense) => sense.trim())
      .filter(Boolean)
      .slice(0, 2);
    return {
      word: candidate,
      ipa: ipa || null,
      pos: pos || null,
      senses,
      english: [],
      audioUrl: null,
      source: "local",
    };
  }
  return null;
}

async function fetchJson(url: string): Promise<unknown | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as unknown;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

const VI_POS: Record<string, string> = {
  "danh từ": "n",
  "động từ": "v",
  "tính từ": "adj",
  "trạng từ": "adv",
  "giới từ": "prep",
  "thán từ": "interj",
  "liên từ": "conj",
  "đại từ": "pron",
};

interface RemoteResult {
  ipa: string | null;
  pos: string | null;
  senses: string[];
  english: string[];
  audioUrl: string | null;
}

function parseMinhqnd(raw: unknown): Partial<RemoteResult> | null {
  if (!isRecord(raw) || raw.exists === false) return null;
  const results = Array.isArray(raw.results) ? raw.results : [];
  const first = results.find(isRecord);
  if (!first) return null;
  let ipa: string | null = null;
  if (Array.isArray(first.pronunciations)) {
    for (const item of first.pronunciations) {
      if (!isRecord(item)) continue;
      const value = asText(item.ipa);
      if (value.startsWith("/")) {
        ipa = value;
        break;
      }
    }
  }
  const senses: string[] = [];
  let pos: string | null = null;
  if (Array.isArray(first.meanings)) {
    for (const item of first.meanings) {
      if (!isRecord(item)) continue;
      const defLang = asText(item.definition_lang).toLowerCase();
      if (defLang && defLang !== "vi") continue;
      const definition = asText(item.definition).replace(/\s+/g, " ");
      if (!definition || definition.includes("(") || definition.length > 90) {
        continue;
      }
      const key = definition.toLowerCase();
      if (senses.some((sense) => sense.toLowerCase() === key)) continue;
      senses.push(definition.replace(/\.$/, ""));
      if (!pos) {
        pos = VI_POS[asText(item.pos).toLowerCase()] ?? null;
      }
      if (senses.length === 2) break;
    }
  }
  if (senses.length === 0 && !ipa) return null;
  return { ipa, pos, senses };
}

function parseFreeDictionary(raw: unknown): Partial<RemoteResult> | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const first = raw.find(isRecord);
  if (!first) return null;
  let ipa: string | null = null;
  let audioUrl: string | null = null;
  if (Array.isArray(first.phonetics)) {
    for (const item of first.phonetics) {
      if (!isRecord(item)) continue;
      const text = asText(item.text);
      if (!ipa && text) ipa = text.startsWith("/") ? text : `/${text}/`;
      const audio = asText(item.audio);
      if (!audioUrl && audio) {
        audioUrl = audio.startsWith("//") ? `https:${audio}` : audio;
      }
    }
  }
  const english: string[] = [];
  let pos: string | null = null;
  if (Array.isArray(first.meanings)) {
    for (const item of first.meanings) {
      if (!isRecord(item)) continue;
      if (!pos) pos = asText(item.partOfSpeech) || null;
      const defs = Array.isArray(item.definitions) ? item.definitions : [];
      for (const def of defs) {
        if (!isRecord(def)) continue;
        const text = asText(def.definition);
        if (text && text.length <= 160) {
          english.push(text);
          break;
        }
      }
      if (english.length === 2) break;
    }
  }
  if (!ipa && english.length === 0 && !audioUrl) return null;
  return { ipa, pos, english, audioUrl };
}

function mergeRemote(
  word: string,
  viPart: Partial<RemoteResult> | null,
  enPart: Partial<RemoteResult> | null,
): DictionaryEntry | null {
  const viSenses = viPart?.senses ?? [];
  const enSenses = enPart?.english ?? [];
  const ipa = viPart?.ipa ?? enPart?.ipa ?? null;
  const audioUrl = enPart?.audioUrl ?? viPart?.audioUrl ?? null;
  const pos = viPart?.pos ?? enPart?.pos ?? null;
  if (viSenses.length === 0 && enSenses.length === 0 && !ipa && !audioUrl) {
    return null;
  }
  return {
    word,
    ipa,
    pos,
    senses: viSenses,
    english: viSenses.length > 0 ? [] : enSenses,
    audioUrl,
    source:
      viSenses.length > 0 ? "api" : enSenses.length > 0 ? "english" : "local",
  };
}

async function fetchRemoteEntry(
  candidates: string[],
): Promise<DictionaryEntry | null> {
  for (const candidate of candidates.slice(0, 3)) {
    const [viRaw, enRaw] = await Promise.all([
      fetchJson(
        `https://dict.minhqnd.com/api/v1/lookup?word=${encodeURIComponent(candidate)}&lang=en&def_lang=vi`,
      ),
      fetchJson(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(candidate)}`,
      ),
    ]);
    const entry = mergeRemote(
      candidate,
      parseMinhqnd(viRaw),
      parseFreeDictionary(enRaw),
    );
    if (entry) return entry;
  }
  return null;
}

/** Fetches only a human audio recording for a word, if one exists. */
export async function fetchAudioUrl(word: string): Promise<string | null> {
  const candidate = candidateWords(word)[0];
  if (!candidate) return null;
  const raw = await fetchJson(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(candidate)}`,
  );
  return parseFreeDictionary(raw)?.audioUrl ?? null;
}

/**
 * Looks up a word. Never throws and never blocks on a failed fetch.
 */
export async function lookupWord(raw: string): Promise<DictionaryEntry> {
  const candidates = candidateWords(raw);
  const display = candidates[0] ?? raw.trim().toLowerCase();
  const empty: DictionaryEntry = {
    word: display,
    ipa: null,
    pos: null,
    senses: [],
    english: [],
    audioUrl: null,
    source: "none",
  };
  if (!display) return empty;

  const cached = readCache(display);
  if (cached) return cached;

  const localFile = await loadLocalFile();
  if (localFile) {
    const local = entryFromLocal(display, localFile);
    if (local) {
      writeCache(display, local);
      return local;
    }
  }

  if (typeof window !== "undefined") {
    const remote = await fetchRemoteEntry(candidates);
    if (remote) {
      writeCache(display, remote);
      return remote;
    }
  }

  return empty;
}

/** Returns the final sound to remind Vietnamese learners about, if any. */
export function finalSoundFor(entry: DictionaryEntry): string | null {
  const ipa = entry.ipa?.replace(/\//g, "").trim().toLowerCase() ?? "";
  if (ipa) {
    const tail = ipa.replace(/[ˈˌ.‿]/g, "");
    if (/(ks|gz)$/.test(tail)) return "/ks/";
    if (/(ts|dz)$/.test(tail)) return "/ts/";
    if (/st$/.test(tail)) return "/st/";
    if (/kt$/.test(tail)) return "/kt/";
    if (/[sz]$/.test(tail)) return "/s/";
    if (/[td]$/.test(tail)) return "/t/ or /d/";
    if (/k$/.test(tail)) return "/k/";
    if (/p$/.test(tail)) return "/p/";
    if (/[fv]$/.test(tail)) return "/f/ or /v/";
    if (/[θð]$/.test(tail)) return "/th/";
    if (/[ʃʒ]$/.test(tail)) return "/sh/";
    if (/tʃ$/.test(tail)) return "/ch/";
    if (/dʒ$/.test(tail)) return "/j/";
    return null;
  }
  const word = entry.word;
  if (/(x|ks)$/.test(word)) return "/ks/";
  if (/(ed)$/.test(word)) return "/t/ or /d/";
  if (/(s)$/.test(word) && !/ss$/.test(word)) return "/s/";
  if (/t$/.test(word)) return "/t/";
  if (/d$/.test(word)) return "/d/";
  if (/k$/.test(word)) return "/k/";
  return null;
}

/** Plays a human recording when available, else uses browser speech. */
export function speakWord(word: string, audioUrl?: string | null): void {
  const speak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = "en-US";
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Speech is best-effort only.
    }
  };
  if (audioUrl) {
    try {
      const audio = new Audio(audioUrl);
      audio.play().catch(speak);
      return;
    } catch {
      // Fall through to browser speech.
    }
  }
  speak();
}
