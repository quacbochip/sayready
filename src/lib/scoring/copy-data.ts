import type { Part } from "../questions";
import type { CriterionKey } from "../types";
import type { CopyBlock, TierOrNone } from "./types";

export const CRITERION_COPY: Record<
  CriterionKey,
  Partial<Record<TierOrNone, CopyBlock>>
> = {
  fluency: {
    low: {
      summary: "Your answers were quite short, so there was little flow to evaluate.",
      tip: "Make each answer longer by adding a reason and a concrete example.",
      title: "Stretch every answer",
      detail:
        "Use Point → Explain → Example. Aim for 3–4 sentences in Part 1 and 6–8 in Part 3.",
      drill:
        "Record a 60-second answer with the frame: 'I think ... because ... For example ...'.",
    },
    mid: {
      summary:
        "You kept going and linked some ideas, but a few answers ran short or lost focus.",
      tip: "Add one clear signpost and one example to each answer.",
      title: "Signpost your ideas",
      detail:
        "Tell the listener where you are going before you explain. One signpost per answer is enough.",
      drill:
        "Open three answers with 'There are two reasons...', 'For example...', and 'On balance...'.",
    },
    high: {
      summary: "You spoke at length and linked your ideas smoothly and naturally.",
      tip: "Keep your flow, and make every sentence add a new point.",
      title: "Make every sentence count",
      detail:
        "You already link ideas well. The next gain is tighter structure, especially in the long turn.",
      drill:
        "Plan Part 2 as four 25-second blocks: what, why, how, and how you felt.",
    },
  },
  vocabulary: {
    low: {
      summary: "You relied on basic words, so some ideas lacked precision.",
      tip: "Learn topic phrases and replace general words like 'good' or 'thing'.",
      title: "Upgrade general words",
      detail:
        "Choose exact words for the topic. 'Rewarding', 'practical skill' and 'time-consuming' show more control than 'good' or 'thing'.",
      drill:
        "Pick five overused words and write two precise replacements for each. Use them in three new answers.",
    },
    mid: {
      summary: "Your meaning was clear, but some words were general or repeated.",
      tip: "Swap two general words in each answer for more exact ones.",
      title: "Use precise topic words",
      detail:
        "One exact word or natural phrase often says more than three general ones. Keep the words you can use correctly.",
      drill:
        "For one answer, replace three general words with exact ones and say the answer again.",
    },
    high: {
      summary:
        "You used a wide range of words and matched them naturally to the topic.",
      tip: "Add natural collocations, and do not force rare words.",
      title: "Sound natural, not complicated",
      detail:
        "A precise phrase that fits the topic sounds stronger than an unusual word used in the wrong place.",
      drill:
        "Take two natural phrases from a model answer and use each in a new sentence about your life.",
    },
  },
  grammar: {
    low: {
      summary:
        "You mostly used short sentences, and basic errors sometimes got in the way.",
      tip: "Add one complex sentence per answer and fix one repeated error.",
      title: "Build one complex sentence per answer",
      detail:
        "Join two short sentences with 'because', 'although', or 'which'. Accuracy matters more than sentence length.",
      drill:
        "Say one idea three ways: with 'because', with 'although', and with 'which'.",
    },
    mid: {
      summary:
        "You used some complex sentences, but errors appeared under time pressure.",
      tip: "Use two reliable complex patterns and slow down on tenses.",
      title: "Control two complex patterns",
      detail:
        "Use 'Although ..., I ...' and '..., which means ...'. Pause before the verb to check the tense.",
      drill: "Record one answer and use each pattern at least twice.",
    },
    high: {
      summary:
        "You used a good mix of sentence forms with only occasional errors.",
      tip: "Keep checking tense and agreement in your longest sentences.",
      title: "Tidy your longer sentences",
      detail:
        "Longer sentences show range. Check subject–verb agreement and past tense in the final clause.",
      drill: "Listen back to your long turn and correct one sentence aloud.",
    },
  },
  pronunciation: {
    none: {
      summary: "Not assessed. Typed answers do not show how you sound.",
      tip: "Retake the test with your microphone to get a delivery estimate.",
      title: "Turn on your microphone",
      detail:
        "A spoken sample gives us pace, pausing and clarity signals to estimate your delivery.",
      drill:
        "Record a 30-second answer to a Part 1 question and listen back once.",
    },
    low: {
      summary:
        "Your delivery was hard to follow in places because of pace, pausing or unclear sounds.",
      tip: "Slow down, finish word endings, and pause instead of filling gaps.",
      title: "Slow down and finish words",
      detail:
        "Aim for 110–140 words per minute. Pause at the end of each idea instead of saying 'um'.",
      drill:
        "Read one paragraph aloud at a steady pace and record it. Check that every word ending is clear.",
    },
    mid: {
      summary:
        "You were mostly easy to follow, with some hesitation or uneven pace.",
      tip: "Pause at idea boundaries and stress the key word in each sentence.",
      title: "Use pauses as punctuation",
      detail:
        "Replace fillers with a silent pause. Stress the important word so the listener can follow your meaning.",
      drill:
        "Re-record one answer. Each time you want to say 'um', pause for one second instead.",
    },
    high: {
      summary: "You sounded clear and steady, at a pace that was easy to follow.",
      tip: "Use stress and intonation to show meaning and keep the listener engaged.",
      title: "Shape your delivery",
      detail:
        "Use your voice to signal emphasis and emotion, not just information. A small pause before a key point adds impact.",
      drill:
        "Record one sentence three ways: neutral, surprised, and excited. Compare how the meaning changes.",
    },
  },
};

export const STRENGTH_COPY: Record<
  CriterionKey,
  Record<TierOrNone, string>
> = {
  fluency: {
    none: "You completed every part of the test.",
    low: "You gave complete answers and kept going, even when ideas were short.",
    mid: "You connected your ideas and kept the conversation moving.",
    high: "Your answers flowed naturally, with clear links between ideas.",
  },
  vocabulary: {
    none: "You completed every part of the test.",
    low: "You made your basic meaning clear with the words you know.",
    mid: "You chose clear words and stayed on topic.",
    high: "You used varied, topic-specific words that made your meaning precise.",
  },
  grammar: {
    none: "You completed every part of the test.",
    low: "You communicated your main idea, even in short sentences.",
    mid: "You attempted complex sentences and kept the meaning clear.",
    high: "You used a range of sentence forms with good control.",
  },
  pronunciation: {
    none: "You completed every part of the test.",
    low: "You made your ideas understood, even when delivery was uneven.",
    mid: "You were easy to follow for most of the test.",
    high: "You spoke clearly and at a steady pace.",
  },
};

export const UPGRADE_BY_PART: Record<Part, string> = {
  1: "I usually ... because ..., especially when ...",
  2: "What made it difficult at first was ..., but over time I learned to ...",
  3: "On balance, I think ... because ..., although ...",
};
