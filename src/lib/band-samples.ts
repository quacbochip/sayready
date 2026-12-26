import { TEST_SAMPLES } from "@/lib/band-samples-data";
import { examinerText } from "@/lib/examiner-text";
import { questionAudioKey } from "@/lib/question-audio";
import type { Question, TestMode } from "@/lib/questions";

/** Bands that have a full sample conversation. */
export type BandSampleBand = 6 | 7 | 8;

export type BandSampleSpeaker = "examiner" | "candidate";

/** One spoken line in a sample conversation. */
export interface BandSampleTurn {
  speaker: BandSampleSpeaker;
  text: string;
}

/** One part (1, 2 or 3) of a sample speaking test conversation. */
export interface BandSamplePart {
  part: 1 | 2 | 3;
  turns: BandSampleTurn[];
}

/** A full sample speaking test conversation for one band. */
export interface BandSampleConversation {
  band: BandSampleBand;
  topic: string;
  parts: BandSamplePart[];
}

const TOPIC = "Neighbourhood and free time";

const PART1_QUESTIONS = [
  "Let's talk about where you live. Do you live in a house or an apartment?",
  "What do you like most about your neighbourhood?",
  "How often do you go out in your free time?",
];

const PART2_CUE =
  "Now I'd like you to describe a place in your city where you like to spend your free time. You should say: where it is, what you do there, who you usually go with, and explain why you like this place.";

const PART3_QUESTIONS = [
  "Do you think public parks are important for people in big cities?",
  "Why do some people prefer to spend their free time indoors?",
];

interface BandAnswers {
  part1: [string, string, string];
  part2: string;
  part3: [string, string];
}

const BAND_ANSWERS: Record<BandSampleBand, BandAnswers> = {
  6: {
    part1: [
      "I live in an apartment. It is on the fifth floor, in a big building near the centre of the city. It is not very big, but it is comfortable for me and my family.",
      "I like my neighbourhood because it is quiet and safe. There is a small park near my home, and some shops and restaurants are very close. I can walk to the supermarket in five minutes.",
      "I usually go out at the weekend. I am busy on weekdays, so I stay at home and study. On Saturday, I often go to a cafe with my friends, or I go to the cinema.",
    ],
    part2:
      "I want to talk about a park near my house. Its name is Green Park, and it is about ten minutes from my home by bike. The park is not very big, but there are many trees and a small lake. I usually go there with my friends at the weekend. We ride our bikes, and then we sit on the grass and talk. Sometimes I go there alone and read a book. I like this place because it is very quiet and the air is fresh. In the city, there are many cars and it is very noisy, so the park is a good place to relax. Also, it is free, so I can go there many times. I feel happy when I am there.",
    part3: [
      "Yes, I think they are important. In a big city, people are very busy and there are many cars. Parks give them a place to relax and do exercise. Also, children can play there, and old people can meet their friends. So I think every city needs some parks.",
      "I think some people are tired after work, so they want to stay at home. They can watch TV or use their phone. Also, sometimes the weather is bad, like it is too hot or it rains a lot. Then it is more comfortable to stay inside.",
    ],
  },
  7: {
    part1: [
      "I live in a two-bedroom apartment on the edge of the city centre. It's not particularly spacious, but it's bright and well located, so it suits me well.",
      "What I like most is how convenient it is. There's a small park just around the corner and a number of shops and cafes within walking distance, so I can get almost everything I need without taking the bus.",
      "It depends on the week, really. During the week I'm usually too tired to go out, so I tend to stay in and relax. At weekends, though, I like to meet up with friends and try a new cafe or go to the cinema.",
    ],
    part2:
      "I'd like to talk about a district called Riverside, which is a park along the river about fifteen minutes from where I live. It's not the biggest park in the city, but it has a really pleasant atmosphere. There's a long path beside the water, a few cafes and plenty of benches where people can sit and watch the boats go by. I usually go there with a couple of close friends on Sunday mornings. We cycle along the river, then stop for a coffee and chat for an hour or so. Sometimes I go on my own if I want to clear my head, because it's quiet in the morning and you can hear the birds instead of the traffic. The main reason I enjoy it is that it helps me slow down after a busy week. It's also free and open to everyone, which I think is quite rare in a large city.",
    part3: [
      "Yes, I definitely think parks are essential. In crowded cities, many people live in small apartments and spend most of their day sitting at a desk, so green spaces give them a chance to get some fresh air and exercise. They also bring people from different backgrounds together, which helps build a sense of community.",
      "There are several reasons, I suppose. A lot of people work long hours, so by the time they get home they simply don't have the energy to go out. Others may be worried about the weather, or they might feel more comfortable in their own space where they can watch a film or play a game. Of course, some people are just naturally more indoorsy than others.",
    ],
  },
  8: {
    part1: [
      "I'm currently living in a compact apartment just a stone's throw from the city centre. It's nothing fancy, but it's got everything I need and the location is hard to beat.",
      "Honestly, the location is what makes it. There's a little park round the corner, a decent bakery on the same street, and the tram stop is only a few minutes away, so I can get by perfectly well without a car.",
      "It varies, to be honest. In the week I'm usually worn out, so I tend to keep things low-key and just cook at home. Come the weekend, though, I like to get out and about, whether that's meeting friends for coffee or going for a long walk.",
    ],
    part2:
      "I'd like to talk about a stretch of riverside parkland not far from where I live. It's a long, narrow green corridor that follows the river for a couple of kilometres, and it's become something of a weekend ritual for me. There's a cycle path along the water, a handful of independent cafes, and plenty of grassy spots where families spread out picnics. I normally head down there with a friend or two on Sunday mornings, and we'll cycle for half an hour or so before grabbing a flat white and just watching the world go by. Occasionally I go on my own, especially when I've had a hectic week and I need some headspace. First thing in the morning it's wonderfully peaceful, and you'd barely know you were in a city. What really draws me in is how easy it makes it to switch off. You can't help but slow down when you're surrounded by trees and water. It doesn't cost a penny, and somehow it recharges me for the week ahead.",
    part3: [
      "I'm convinced they are, and I'd go as far as saying they're non-negotiable in a big city. When people are crammed into high-rise flats and glued to their desks all day, a bit of greenery is often the only chance they get to breathe properly and stretch their legs. On top of that, parks act as a social leveller: you'll find pensioners doing tai chi next to students having a picnic, and that kind of mixing is good for a community's health.",
      "I can see both sides, really. For a lot of people it's simply a question of energy. By the time they clock off, all they want is to curl up on the sofa. Then there's the pull of technology: streaming services and games make staying in far more entertaining than it used to be. And let's not forget the weather, which can put anyone off. That said, I think for some people it's just habit, and once they break it they actually enjoy getting out.",
    ],
  },
};

function pairTurns(pairs: [examiner: string, candidate: string][]): BandSampleTurn[] {
  return pairs.flatMap(([examiner, candidate]) => [
    { speaker: "examiner" as const, text: examiner },
    { speaker: "candidate" as const, text: candidate },
  ]);
}

function buildConversation(band: BandSampleBand): BandSampleConversation {
  const answers = BAND_ANSWERS[band];
  return {
    band,
    topic: TOPIC,
    parts: [
      {
        part: 1,
        turns: pairTurns([
          [PART1_QUESTIONS[0], answers.part1[0]],
          [PART1_QUESTIONS[1], answers.part1[1]],
          [PART1_QUESTIONS[2], answers.part1[2]],
        ]),
      },
      {
        part: 2,
        turns: pairTurns([[PART2_CUE, answers.part2]]),
      },
      {
        part: 3,
        turns: pairTurns([
          [PART3_QUESTIONS[0], answers.part3[0]],
          [PART3_QUESTIONS[1], answers.part3[1]],
        ]),
      },
    ],
  };
}

/** All full sample conversations, in band order. */
export function bandSamples(): BandSampleConversation[] {
  return [buildConversation(6), buildConversation(7), buildConversation(8)];
}

/** Returns the sample conversation for one band. */
export function bandSampleConversation(band: BandSampleBand): BandSampleConversation {
  return buildConversation(band);
}

function conversationFromEntry(
  title: string,
  rows: { id: string; part: 1 | 2 | 3; examiner: string; answers: Record<BandSampleBand, string> }[],
  band: BandSampleBand,
): BandSampleConversation {
  const parts: BandSamplePart[] = [1, 2, 3]
    .map((part) => ({
      part: part as 1 | 2 | 3,
      turns: pairTurns(
        rows
          .filter((row) => row.part === part)
          .map((row) => [row.examiner, row.answers[band]]),
      ),
    }))
    .filter((part) => part.turns.length > 0);
  return { band, topic: title, parts };
}

/** Sample conversation for one built-in test and band, or null when unknown. */
export function testBandSampleConversation(
  testId: string | undefined,
  band: BandSampleBand,
): BandSampleConversation | null {
  if (!testId) return null;
  const entry = TEST_SAMPLES[testId];
  if (!entry) return null;
  return conversationFromEntry(entry.title, entry.questions, band);
}

/** All sample conversations of all built-in tests, for one band or all bands. */
export function testBandSamples(band?: BandSampleBand): BandSampleConversation[] {
  const bands: BandSampleBand[] = band ? [band] : [6, 7, 8];
  return Object.values(TEST_SAMPLES).flatMap((entry) =>
    bands.map((item) => conversationFromEntry(entry.title, entry.questions, item)),
  );
}

/**
 * Picks the sample band for one overall band:
 * below 6 shows band 6, 6 up to 7 shows band 7, and 7 or more shows band 8.
 */
export function sampleBandForOverall(overall: number): BandSampleBand {
  if (!Number.isFinite(overall) || overall < 6) return 6;
  if (overall < 7) return 7;
  return 8;
}

/**
 * Picks the sample conversation for a report. Uses the test's own sample when
 * the report belongs to a built-in test and its questions match. Other tests,
 * such as tests added by an admin, use the default sample for the band.
 */
export function reportBandSampleConversation(options: {
  overall: number;
  testId?: string;
  mode: TestMode;
  questions?: Question[];
}): BandSampleConversation {
  const band = sampleBandForOverall(options.overall);
  const entry = options.testId ? TEST_SAMPLES[options.testId] : undefined;
  const questions = options.questions ?? [];
  if (!entry || questions.length === 0) return bandSampleConversation(band);
  const rowsById = new Map(entry.questions.map((row) => [row.id, row]));
  const allMatch = questions.every((question) => {
    const row = rowsById.get(question.id);
    return row !== undefined && examinerText(question) === row.examiner;
  });
  if (!allMatch) return bandSampleConversation(band);
  return conversationFromEntry(entry.title, entry.questions, band);
}

/** All turns of one conversation, in speaking order. */
export function bandSampleTurns(sample: BandSampleConversation): BandSampleTurn[] {
  return sample.parts.flatMap((part) => part.turns);
}

/** Full spoken text of one conversation, one turn per line. */
export function bandSampleSpokenText(sample: BandSampleConversation): string {
  return bandSampleTurns(sample)
    .map((turn) => turn.text.trim())
    .join("\n");
}

/** Stable file key for the MP3 of one sample conversation. */
export function bandSampleAudioKey(sample: BandSampleConversation): string {
  return questionAudioKey(bandSampleSpokenText(sample));
}

/** Static file path of the pre-made sample conversation MP3. */
export function bandSampleAudioPath(band: BandSampleBand): string {
  return `/audio/samples/${bandSampleAudioKey(bandSampleConversation(band))}.mp3`;
}
