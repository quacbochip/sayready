import type { Part } from "../questions";
import type {
  AdvancedPhrase,
  BandPoint,
  GrammarCheck,
} from "./types";

export const STOPWORDS: ReadonlySet<string> = new Set(
  `a about above after again against all am an and any are aren't as at be because been before being below between both but by can can't cannot could couldn't did didn't do does doesn't doing don't down during each few for from further had hadn't has hasn't have haven't having he he'd he'll he's her here here's hers herself him himself his how how's i i'd i'll i'm i've if in into is isn't it it's its itself just let's me more most mustn't my myself no nor not of off on once only or other ought our ours ourselves out over own same shan't she she'd she'll she's should shouldn't so some such than that that's the their theirs them themselves then there there's these they they'd they'll they're they've this those through to too under until up very was wasn't we we'd we'll we're we've were weren't what what's when when's where where's which while who who's whom why why's with won't would wouldn't you you'd you'll you're you've your yours yourself yourselves`.split(
    /\s+/,
  ),
);

export const FILLER_WORDS: ReadonlySet<string> = new Set([
  "um",
  "uh",
  "erm",
  "uhm",
  "ah",
  "basically",
  "actually",
]);

export const FILLER_PATTERN =
  /\b(?:um+|uh+|erm+|uhm+|ah+|you know|i mean|sort of|kind of|basically|actually)\b/gi;

export const VAGUE_PATTERN =
  /\b(?:good|thing|things|nice|stuff|bad|a lot of)\b/gi;

export const DISCOURSE_PATTERNS: RegExp[] = [
  /\bhowever\b/gi,
  /\balthough\b/gi,
  /\bthough\b/gi,
  /\bbecause\b/gi,
  /\bfor example\b/gi,
  /\bfor instance\b/gi,
  /\bon the other hand\b/gi,
  /\bin addition\b/gi,
  /\bmoreover\b/gi,
  /\bfurthermore\b/gi,
  /\bfirstly\b/gi,
  /\bsecondly\b/gi,
  /\bfinally\b/gi,
  /\bin my opinion\b/gi,
  /\bi think\b/gi,
  /\bi believe\b/gi,
  /\bas far as i know\b/gi,
  /\bcompared with\b/gi,
  /\bwhereas\b/gi,
  /\bthat's why\b/gi,
  /\bthe reason is\b/gi,
  /\bon balance\b/gi,
  /\bin the long run\b/gi,
  /\bto be honest\b/gi,
  /\bto be fair\b/gi,
  /\bon top of that\b/gi,
  /\bthat said\b/gi,
  /\blet's not forget\b/gi,
  /\bcome the weekend\b/gi,
  /\bi suppose\b/gi,
  /\bi'd say\b/gi,
  /\bthen there's\b/gi,
  /\ball in all\b/gi,
  /\bat the same time\b/gi,
  /\bfirst thing\b/gi,
  /\bin the week\b/gi,
];

export const COMPLEX_PATTERNS: RegExp[] = [
  /\bbecause\b/gi,
  /\balthough\b/gi,
  /\bthough\b/gi,
  /\beven though\b/gi,
  /\bwhich\b/gi,
  /\bwho\b/gi,
  /\bwhere\b/gi,
  /\bwhen\b/gi,
  /\bwhile\b/gi,
  /\bwhereas\b/gi,
  /\bif\b/gi,
  /\bunless\b/gi,
  /\bso that\b/gi,
  /\bin order to\b/gi,
  /\bdespite\b/gi,
  /\brather than\b/gi,
  /\bnot only\b/gi,
  /\bas long as\b/gi,
  /\bsince\b/gi,
  /\btherefore\b/gi,
  /\bthat's why\b/gi,
  /\bthe reason is\b/gi,
  /\bwhether\b/gi,
  /\bonce\b/gi,
  /\bas well as\b/gi,
  /\beven if\b/gi,
  /\bgiven that\b/gi,
  /\bprovided that\b/gi,
  /\bin case\b/gi,
  /\bno matter\b/gi,
  /\bas if\b/gi,
];

export const ADVANCED_WORDS: ReadonlySet<string> = new Set(
  `ability accessible accomplish accurate achieve achievement acquire adapt adequate adjust advantage affordable ambition ambitious analyse anxiety apparent appreciate approach appropriate aspect assess assist attitude authentic automatic awareness beneficial benefit broaden capable capability career challenge challenging circumstance communicate competitive concentrate confidence confident considerable consistent constantly contribute convenient creative critical crucial cultural curiosity curious decline dedicate demanding determined disadvantage discipline discover diverse effective efficient eliminate emerge emotional encourage engage enhance enormous ensure environment essential establish eventually evidence expand expectation experience experiment expert explore expose factor fascinating flexible focus frequent frustrating fundamental generate gradually grasp hesitate identify ignore impact improve independent influence initiative innovative insight interact involve isolate knowledge maintain master memorable method mindset motivate motivation negative nervous obstacle opportunity option organise overcome particular passion patient perform permanent persist perspective persuade practical prefer pressure prevent priority process productive professional progress promote propose pursue quality react realize reasonable recognize recommend reduce reflect regular relate reliable remarkable remind require research resource responsibility responsible rewarding routine rural schedule significant solution specific strategy strength stressful structure struggle succeed success support surround sustainable tackle technique temporary theoretical tolerate traditional transfer transform typical unique urban valuable variety various vary virtual volunteer willing worthwhile overwhelming intensive interactive distraction instant convenient affordable spacious located atmosphere pleasant benches crowded community backgrounds indoorsy compact fancy decent ritual corridor handful hectic headspace peaceful recharge crammed greenery leveller wonderfully pensioners entertaining streaming negotiable`.split(
    /\s+/,
  ),
);

export const ADVANCED_PHRASES: AdvancedPhrase[] = [
  { phrase: "trial and error", display: "trial and error" },
  { phrase: "step by step", display: "step by step" },
  { phrase: "from scratch", display: "from scratch" },
  { phrase: "out of my comfort zone", display: "out of my comfort zone" },
  { phrase: "sense of achievement", display: "sense of achievement" },
  { phrase: "time consuming", display: "time-consuming" },
  { phrase: "self taught", display: "self-taught" },
  { phrase: "hands on", display: "hands-on" },
  { phrase: "lifelong", display: "lifelong" },
  { phrase: "day to day", display: "day-to-day" },
  { phrase: "in the long run", display: "in the long run" },
  { phrase: "wide range of", display: "a wide range of" },
  { phrase: "get the hang of", display: "get the hang of" },
  { phrase: "broaden my horizons", display: "broaden my horizons" },
  { phrase: "make a difference", display: "make a difference" },
  { phrase: "keep up with", display: "keep up with" },
  { phrase: "figure out", display: "figure out" },
  { phrase: "come up with", display: "come up with" },
  { phrase: "look up to", display: "look up to" },
  { phrase: "take advantage of", display: "take advantage of" },
  { phrase: "stone's throw", display: "a stone's throw" },
  { phrase: "hard to beat", display: "hard to beat" },
  { phrase: "worn out", display: "worn out" },
  { phrase: "low key", display: "low-key" },
  { phrase: "get out and about", display: "get out and about" },
  { phrase: "switch off", display: "switch off" },
  { phrase: "a handful of", display: "a handful of" },
  { phrase: "high rise", display: "high-rise" },
  { phrase: "non negotiable", display: "non-negotiable" },
  { phrase: "social leveller", display: "social leveller" },
  { phrase: "curl up", display: "curl up" },
  { phrase: "clock off", display: "clock off" },
  { phrase: "a couple of", display: "a couple of" },
  { phrase: "plenty of", display: "plenty of" },
  { phrase: "a number of", display: "a number of" },
  { phrase: "walking distance", display: "walking distance" },
  { phrase: "around the corner", display: "around the corner" },
  { phrase: "fresh air", display: "fresh air" },
  { phrase: "clear my head", display: "clear my head" },
  { phrase: "slow down", display: "slow down" },
  { phrase: "open to everyone", display: "open to everyone" },
  { phrase: "something of a", display: "something of a" },
  { phrase: "put off", display: "put off" },
];

export const GRAMMAR_CHECKS: GrammarCheck[] = [
  { re: /\bi\s+am\s+not\s+agree\b/i, fix: "I don't agree" },
  { re: /\bi\s+am\s+agree\b/i, fix: "I agree" },
  { re: /\bi\s+have\s+\d+\s+years\s+old\b/i, fix: "I am ... years old" },
  { re: /\bdiscuss\s+about\b/i, fix: "discuss (no 'about')" },
  {
    re: /\bmore\s+(?:better|easier|faster|cheaper|bigger|smaller|worse)\b/i,
    fix: "use the comparative without 'more' (e.g., 'better')",
  },
  {
    re: /\b(?:informations|advices|peoples|homeworks|furnitures|equipments|knowledges)\b/i,
    fix: "use the singular form (e.g., 'information')",
  },
  { re: /\bcan\s+able\s+to\b/i, fix: "'can' or 'am able to'" },
  { re: /\bdidn't\s+went\b/i, fix: "didn't go" },
  { re: /\bdidn't\s+used\s+to\b/i, fix: "didn't use to" },
  {
    re: /\blisten\s+(?:music|the radio|podcasts)\b/i,
    fix: "listen to music / the radio / podcasts",
  },
  {
    re: /\bwait\s+(?:someone|somebody|me|him|her|us|them)\b/i,
    fix: "wait for ...",
  },
  { re: /\bmarry\s+with\b/i, fix: "marry (no 'with')" },
  { re: /\bin\s+nowadays\b/i, fix: "nowadays" },
  { re: /\bthe\s+most\s+cheapest\b/i, fix: "the cheapest" },
  {
    re: /\bone\s+of\s+the\s+most\s+\w+\s+thing\b/i,
    fix: "one of the most ... things",
  },
  {
    re: /\bi\s+am\s+living\s+here\s+since\b/i,
    fix: "I have lived here since",
  },
  { re: /\bvery\s+enjoy\b/i, fix: "really enjoy" },
  { re: /\bexplain\s+me\b/i, fix: "explain to me" },
  {
    re: /\bgood\s+in\s+(?:english|maths|math|science|cooking|sports)\b/i,
    fix: "good at ...",
  },
];

export const PART_TARGET_WORDS: Record<Part, number> = { 1: 55, 2: 150, 3: 90 };

export const LENGTH_BAND_POINTS: BandPoint[] = [
  [0, 1.8],
  [0.2, 3.0],
  [0.4, 4.2],
  [0.6, 5.2],
  [0.85, 6.3],
  [1.1, 7.2],
  [1.4, 8.0],
  [1.8, 8.6],
  [2.4, 9.0],
];

export const PACE_BAND_POINTS: BandPoint[] = [
  [35, 2.6],
  [50, 3.6],
  [65, 4.6],
  [85, 5.8],
  [100, 6.8],
  [115, 7.6],
  [135, 8.0],
  [160, 7.8],
  [185, 6.8],
  [215, 5.5],
  [260, 4.0],
];

export const DIVERSITY_BAND_POINTS: BandPoint[] = [
  [0.25, 3.5],
  [0.35, 4.4],
  [0.45, 5.3],
  [0.55, 6.2],
  [0.65, 7.1],
  [0.75, 7.8],
  [0.85, 8.4],
];

export const ADVANCED_WORD_BAND_POINTS: BandPoint[] = [
  [0, 4.2],
  [0.8, 5.0],
  [1.7, 5.8],
  [3.0, 6.6],
  [4.5, 7.3],
  [6.5, 8.0],
  [9.0, 8.5],
  [13.0, 8.9],
];

export const COHESION_BAND_POINTS: BandPoint[] = [
  [0, 4.2],
  [0.35, 4.9],
  [0.8, 5.7],
  [1.4, 6.5],
  [2.2, 7.2],
  [3.2, 7.8],
  [4.5, 8.3],
];

export const CONFIDENCE_BAND_POINTS: BandPoint[] = [
  [0.6, 3.2],
  [0.7, 4.3],
  [0.8, 5.4],
  [0.87, 6.2],
  [0.92, 7.0],
  [0.96, 7.6],
  [0.985, 8.2],
  [0.998, 8.6],
];
