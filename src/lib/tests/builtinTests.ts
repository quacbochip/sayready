import type { Question } from "@/lib/questions";

import { createDefaultTest, type PracticeTest } from "./schema";

/** Bump this when new built-in tests are added, so existing stores get them. */
export const BUILTIN_SEED_VERSION = "2";

function travelTest(now: string): PracticeTest {
  const questions: Question[] = [
    {
      id: "p1-meal",
      part: 1,
      topic: "Food",
      prompt: "What is a meal you often cook or eat at home?",
      prepSeconds: 0,
      answerSeconds: 30,
      hint: "Name the dish. Say when you eat it and why you like it.",
    },
    {
      id: "p1-travel",
      part: 1,
      topic: "Getting around",
      prompt: "How do you usually travel to work or school?",
      prepSeconds: 0,
      answerSeconds: 30,
      hint: "Name the transport. Add one thing you like or dislike about it.",
    },
    {
      id: "p1-festival",
      part: 1,
      topic: "Celebrations",
      prompt: "What is a festival or holiday you enjoy in your country?",
      prepSeconds: 0,
      answerSeconds: 30,
      hint: "Name the event. Say what you usually do on that day.",
    },
    {
      id: "p2-trip",
      part: 2,
      topic: "A short trip",
      prompt: "Describe a short trip you took to a place near your home.",
      bullets: [
        "where you went",
        "who you went with",
        "what you did there",
        "and explain why you remember this trip",
      ],
      prepSeconds: 60,
      answerSeconds: 120,
      hint: "Use all four prompts. Aim to speak for 90–120 seconds.",
    },
    {
      id: "p3-foreign-food",
      part: 3,
      topic: "Food and culture",
      prompt:
        "Why do you think people enjoy trying food from other countries?",
      prepSeconds: 0,
      answerSeconds: 45,
      hint: "Give an opinion, explain it, then add an example.",
    },
    {
      id: "p3-booking",
      part: 3,
      topic: "Travel and technology",
      prompt:
        "How has the internet changed the way people plan their holidays?",
      prepSeconds: 0,
      answerSeconds: 45,
      hint: "Compare the past and now. Use a clear example.",
    },
    {
      id: "p3-festivals",
      part: 3,
      topic: "Festivals and community",
      prompt: "Do festivals and public holidays help bring people together?",
      prepSeconds: 0,
      answerSeconds: 45,
      hint: "State your view, give a reason, and consider the other side.",
    },
  ];

  return {
    id: "travel-food-celebrations",
    title: "Travel, food and celebrations",
    summary:
      "A seven-question mock test about a favourite meal, how you travel, festivals and a short trip.",
    active: true,
    createdAt: now,
    updatedAt: now,
    questions,
  };
}

function workTest(now: string): PracticeTest {
  const questions: Question[] = [
    {
      id: "p1-morning",
      part: 1,
      topic: "Daily routine",
      prompt: "What is the first thing you usually do after you wake up?",
      prepSeconds: 0,
      answerSeconds: 30,
      hint: "Say what it is. Add why you do it first.",
    },
    {
      id: "p1-messages",
      part: 1,
      topic: "Communication",
      prompt: "Do you prefer to send a message or make a phone call? Why?",
      prepSeconds: 0,
      answerSeconds: 30,
      hint: "Pick one. Give one clear reason.",
    },
    {
      id: "p1-worktool",
      part: 1,
      topic: "Study or work",
      prompt: "What is one tool or app you use often at work or school?",
      prepSeconds: 0,
      answerSeconds: 30,
      hint: "Name the tool. Say what you use it for.",
    },
    {
      id: "p2-helped",
      part: 2,
      topic: "Helping someone learn",
      prompt: "Describe a time you helped someone learn something new.",
      bullets: [
        "what they wanted to learn",
        "how you helped them",
        "what was difficult about it",
        "and explain how you felt when they learned it",
      ],
      prepSeconds: 60,
      answerSeconds: 120,
      hint: "Use all four prompts. Aim to speak for 90–120 seconds.",
    },
    {
      id: "p3-remote",
      part: 3,
      topic: "Work and offices",
      prompt: "Is it better for people to work from home or in an office?",
      prepSeconds: 0,
      answerSeconds: 45,
      hint: "State your view, give a reason, and consider the other side.",
    },
    {
      id: "p3-teamwork",
      part: 3,
      topic: "Technology and teamwork",
      prompt: "How has technology changed the way people work in teams?",
      prepSeconds: 0,
      answerSeconds: 45,
      hint: "Compare the past and now. Use a clear example.",
    },
    {
      id: "p3-newtools",
      part: 3,
      topic: "Learning new tools",
      prompt:
        "Should people learn to use new technology as soon as it appears?",
      prepSeconds: 0,
      answerSeconds: 45,
      hint: "Give an opinion, explain it, then add an example.",
    },
  ];

  return {
    id: "work-technology-habits",
    title: "Work, technology and daily habits",
    summary:
      "A seven-question mock test about mornings, messages, helping someone learn and how work is changing.",
    active: true,
    createdAt: now,
    updatedAt: now,
    questions,
  };
}

function citiesTest(now: string): PracticeTest {
  const questions: Question[] = [
    {
      id: "p1-city",
      part: 1,
      topic: "City life",
      prompt: "Is your city or town a good place for young people to live?",
      prepSeconds: 0,
      answerSeconds: 30,
      hint: "Say yes or no. Give one reason.",
    },
    {
      id: "p1-nature",
      part: 1,
      topic: "Time outdoors",
      prompt: "How often do you spend time in a park or in nature?",
      prepSeconds: 0,
      answerSeconds: 30,
      hint: "Say how often. Say what you do there.",
    },
    {
      id: "p1-walking",
      part: 1,
      topic: "Getting around",
      prompt: "Do you often walk or cycle in your area?",
      prepSeconds: 0,
      answerSeconds: 30,
      hint: "Answer directly. Add one reason or example.",
    },
    {
      id: "p2-greenplace",
      part: 2,
      topic: "A green place",
      prompt: "Describe a park or green place you visited and enjoyed.",
      bullets: [
        "where it is",
        "when you went there",
        "what you saw or did",
        "and explain why you liked it",
      ],
      prepSeconds: 60,
      answerSeconds: 120,
      hint: "Use all four prompts. Aim to speak for 90–120 seconds.",
    },
    {
      id: "p3-bigcities",
      part: 3,
      topic: "Cities and people",
      prompt:
        "Why do many people move from the countryside to big cities?",
      prepSeconds: 0,
      answerSeconds: 45,
      hint: "Give an opinion, explain it, then add an example.",
    },
    {
      id: "p3-traffic",
      part: 3,
      topic: "Traffic and transport",
      prompt: "What can cities do to reduce traffic in busy areas?",
      prepSeconds: 0,
      answerSeconds: 45,
      hint: "Suggest one or two ideas. Explain how each one helps.",
    },
    {
      id: "p3-env-schools",
      part: 3,
      topic: "The environment",
      prompt:
        "Should schools teach children more about protecting the environment?",
      prepSeconds: 0,
      answerSeconds: 45,
      hint: "State your view, give a reason, and consider the other side.",
    },
  ];

  return {
    id: "cities-nature-environment",
    title: "Cities, nature and the environment",
    summary:
      "A seven-question mock test about city life, time outdoors, traffic and a green place you like.",
    active: true,
    createdAt: now,
    updatedAt: now,
    questions,
  };
}

function photosTest(now: string): PracticeTest {
  const questions: Question[] = [
    {
      id: "p1-photos",
      part: 1,
      topic: "Taking photos",
      prompt: "Do you take many photos with your phone?",
      prepSeconds: 0,
      answerSeconds: 30,
      hint: "Answer directly. Say what you usually photograph.",
    },
    {
      id: "p1-reading",
      part: 1,
      topic: "Reading",
      prompt: "What kind of books or articles do you like to read?",
      prepSeconds: 0,
      answerSeconds: 30,
      hint: "Name the type. Say why you enjoy it.",
    },
    {
      id: "p1-rainy",
      part: 1,
      topic: "Free time",
      prompt: "What do you usually do on a rainy day?",
      prepSeconds: 0,
      answerSeconds: 30,
      hint: "Give one or two activities and a short reason.",
    },
    {
      id: "p2-photo",
      part: 2,
      topic: "A photo you like",
      prompt: "Describe a photo or picture that you like a lot.",
      bullets: [
        "what it shows",
        "where you took it or where you saw it",
        "when you took or saw it",
        "and explain why you like it",
      ],
      prepSeconds: 60,
      answerSeconds: 120,
      hint: "Use all four prompts. Aim to speak for 90–120 seconds.",
    },
    {
      id: "p3-manyphotos",
      part: 3,
      topic: "Photos and technology",
      prompt: "Why do people take so many photos today?",
      prepSeconds: 0,
      answerSeconds: 45,
      hint: "Give an opinion, explain it, then add an example.",
    },
    {
      id: "p3-screens",
      part: 3,
      topic: "Reading habits",
      prompt: "Is reading on a screen different from reading on paper?",
      prepSeconds: 0,
      answerSeconds: 45,
      hint: "Compare the two. Use a clear example.",
    },
    {
      id: "p3-memories",
      part: 3,
      topic: "Memory and photos",
      prompt:
        "Do photos help people remember the past, or do they change how we remember it?",
      prepSeconds: 0,
      answerSeconds: 45,
      hint: "State your view, give a reason, and consider the other side.",
    },
  ];

  return {
    id: "photos-reading-memories",
    title: "Photos, reading and memories",
    summary:
      "A seven-question mock test about photos, reading habits, rainy days and a picture you like.",
    active: true,
    createdAt: now,
    updatedAt: now,
    questions,
  };
}

/** All built-in tests. Each is a full set of Part 1, 2 and 3 questions. */
export function createBuiltInTests(
  now: string = new Date().toISOString(),
): PracticeTest[] {
  return [
    createDefaultTest(now),
    travelTest(now),
    workTest(now),
    citiesTest(now),
    photosTest(now),
  ];
}
