import { PART_GUIDES } from "@/lib/part-guides";

export const PART1_EXAMPLE_QUESTION =
  "Do you prefer studying at home or at a library?";
export const PART1_EXAMPLE_ANSWER =
  "I usually study at home because my desk is quiet, and I can make tea whenever I need a short break. But when I have an important exam, I go to the library, since seeing other people work helps me stay focused.";

export const PART2_CUE_CARD_QUESTION =
  "Describe a skill you learned that was difficult at first.";
export const PART2_CUE_CARD_BULLETS = [
  "what the skill was",
  "when and where you learned it",
  "how you practised it",
  "and explain how you felt when you could finally do it well.",
];
export const PART2_CUE_CARD_SPEECH = `${PART2_CUE_CARD_QUESTION} You should say: ${PART2_CUE_CARD_BULLETS.join(", ")}`;
export const PART2_MODEL_ANSWER =
  "I'd like to talk about swimming, which I learned when I was about nine years old at a small pool near my grandparents' house. At first, I was really afraid of putting my head under the water, so the first few lessons were quite frustrating. My instructor asked me to practise blowing bubbles and kicking with a board before I tried to swim on my own. I also went to the pool twice a week with my cousin, and he kept encouraging me. After about two months, something just clicked and I managed to swim across the pool without stopping. I felt so proud of myself that day, because I had almost given up a few times. Looking back, the whole experience taught me that progress takes patience, and that practising a little bit every week is better than trying to learn everything at once.";

export const PART3_EXAMPLE_QUESTION =
  "Do you think people rely too much on technology in their daily lives?";
export const PART3_EXAMPLE_ANSWER =
  "I think many people do, yes, especially in big cities. Technology saves time, so it is easy to depend on it. For example, most of my friends cannot go to a new place without a map app, even when the route is quite simple. However, I would not say everyone relies on it too much. Some people still cook, read paper books and keep paper notes because they enjoy it. So I'd say the problem is not technology itself, but how much we use it without thinking.";

/** One fixed guide example played as a two-voice conversation. */
export interface GuideConversation {
  id: string;
  question: string;
  answer: string;
}

/** All fixed examples shown on the guide pages, in page order. */
export function guideConversations(): GuideConversation[] {
  const list: GuideConversation[] = [
    {
      id: "part-1-example",
      question: PART1_EXAMPLE_QUESTION,
      answer: PART1_EXAMPLE_ANSWER,
    },
    {
      id: "part-2-cue-card",
      question: PART2_CUE_CARD_SPEECH,
      answer: "",
    },
    {
      id: "part-2-model",
      question: PART2_CUE_CARD_SPEECH,
      answer: PART2_MODEL_ANSWER,
    },
    {
      id: "part-3-example",
      question: PART3_EXAMPLE_QUESTION,
      answer: PART3_EXAMPLE_ANSWER,
    },
  ];
  for (const guide of PART_GUIDES) {
    guide.samples.forEach((sample, index) => {
      list.push({
        id: `${guide.slug}-${index}`,
        question: sample.question,
        answer: sample.answer,
      });
    });
  }
  return list;
}
