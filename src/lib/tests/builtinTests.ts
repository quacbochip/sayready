import type { Difficulty, Part, Question } from "@/lib/questions";

import { createMoreBuiltInTests } from "./builtinTestsMore";
import {
  createDefaultTest,
  defaultLevelForPart,
  normalizeSubject,
  type PracticeTest,
  type TestSubject,
} from "./schema";

/** Bump this when new built-in tests are added, so existing stores get them. */
export const BUILTIN_SEED_VERSION = "4";

const P2_HINT = "Use all four prompts. Aim to speak for 90–120 seconds.";
const P3_OPINION = "Give an opinion, explain it, then add an example.";
const P3_BOTH = "State your view, give a reason, and consider the other side.";
const P3_EXAMPLE = "Compare the past and now. Use a clear example.";

function q(
  id: string,
  part: Part,
  topic: string,
  level: Difficulty,
  prompt: string,
  hint: string,
  bullets?: string[],
): Question {
  return {
    id,
    part,
    topic,
    level,
    prompt,
    ...(bullets ? { bullets } : {}),
    prepSeconds: part === 2 ? 60 : 0,
    answerSeconds: part === 2 ? 120 : part === 3 ? 45 : 30,
    hint,
  };
}

function makeTest(
  id: string,
  title: string,
  summary: string,
  subject: TestSubject,
  questions: Question[],
  now: string,
): PracticeTest {
  return {
    id,
    title,
    summary,
    subject,
    active: true,
    createdAt: now,
    updatedAt: now,
    questions,
  };
}

function travelTest(now: string): PracticeTest {
  return makeTest(
    "travel-food-celebrations",
    "Travel, food and celebrations",
    "A seven-question mock test about a favourite meal, how you travel, festivals and a short trip.",
    "travel",
    [
      q("p1-meal", 1, "Food", "easy", "What is a meal you often cook or eat at home?", "Name the dish. Say when you eat it and why you like it."),
      q("p1-travel", 1, "Getting around", "easy", "How do you usually travel to work or school?", "Name the transport. Add one thing you like or dislike about it."),
      q("p1-festival", 1, "Celebrations", "easy", "What is a festival or holiday you enjoy in your country?", "Name the event. Say what you usually do on that day."),
      q(
        "p2-trip",
        2,
        "A short trip",
        "medium",
        "Describe a short trip you took to a place near your home.",
        P2_HINT,
        ["where you went", "who you went with", "what you did there", "and explain why you remember this trip"],
      ),
      q("p3-foreign-food", 3, "Food and culture", "medium", "Why do you think people enjoy trying food from other countries?", P3_OPINION),
      q("p3-booking", 3, "Travel and technology", "medium", "How has the internet changed the way people plan their holidays?", P3_EXAMPLE),
      q("p3-festivals", 3, "Festivals and community", "hard", "Do festivals and public holidays help bring people together?", P3_BOTH),
    ],
    now,
  );
}

function workTest(now: string): PracticeTest {
  return makeTest(
    "work-technology-habits",
    "Work, technology and daily habits",
    "A seven-question mock test about mornings, messages, helping someone learn and how work is changing.",
    "work",
    [
      q("p1-morning", 1, "Daily routine", "easy", "What is the first thing you usually do after you wake up?", "Say what it is. Add why you do it first."),
      q("p1-messages", 1, "Communication", "medium", "Do you prefer to send a message or make a phone call? Why?", "Pick one. Give one clear reason."),
      q("p1-worktool", 1, "Study or work", "easy", "What is one tool or app you use often at work or school?", "Name the tool. Say what you use it for."),
      q(
        "p2-helped",
        2,
        "Helping someone learn",
        "medium",
        "Describe a time you helped someone learn something new.",
        P2_HINT,
        ["what they wanted to learn", "how you helped them", "what was difficult about it", "and explain how you felt when they learned it"],
      ),
      q("p3-remote", 3, "Work and offices", "medium", "Is it better for people to work from home or in an office?", P3_BOTH),
      q("p3-teamwork", 3, "Technology and teamwork", "medium", "How has technology changed the way people work in teams?", P3_EXAMPLE),
      q("p3-newtools", 3, "Learning new tools", "hard", "Should people learn to use new technology as soon as it appears?", P3_BOTH),
    ],
    now,
  );
}

function citiesTest(now: string): PracticeTest {
  return makeTest(
    "cities-nature-environment",
    "Cities, nature and the environment",
    "A seven-question mock test about city life, time outdoors, traffic and a green place you like.",
    "city",
    [
      q("p1-city", 1, "City life", "easy", "Is your city or town a good place for young people to live?", "Say yes or no. Give one reason."),
      q("p1-nature", 1, "Time outdoors", "easy", "How often do you spend time in a park or in nature?", "Say how often. Say what you do there."),
      q("p1-walking", 1, "Getting around", "easy", "Do you often walk or cycle in your area?", "Answer directly. Add one reason or example."),
      q(
        "p2-greenplace",
        2,
        "A green place",
        "medium",
        "Describe a park or green place you visited and enjoyed.",
        P2_HINT,
        ["where it is", "when you went there", "what you saw or did", "and explain why you liked it"],
      ),
      q("p3-bigcities", 3, "Cities and people", "medium", "Why do many people move from the countryside to big cities?", P3_OPINION),
      q("p3-traffic", 3, "Traffic and transport", "hard", "What can cities do to reduce traffic in busy areas?", "Suggest one or two ideas. Explain how each one helps."),
      q("p3-env-schools", 3, "The environment", "medium", "Should schools teach children more about protecting the environment?", P3_BOTH),
    ],
    now,
  );
}

function photosTest(now: string): PracticeTest {
  return makeTest(
    "photos-reading-memories",
    "Photos, reading and memories",
    "A seven-question mock test about photos, reading habits, rainy days and a picture you like.",
    "hobbies",
    [
      q("p1-photos", 1, "Taking photos", "easy", "Do you take many photos with your phone?", "Answer directly. Say what you usually photograph."),
      q("p1-reading", 1, "Reading", "easy", "What kind of books or articles do you like to read?", "Name the type. Say why you enjoy it."),
      q("p1-rainy", 1, "Free time", "easy", "What do you usually do on a rainy day?", "Give one or two activities and a short reason."),
      q(
        "p2-photo",
        2,
        "A photo you like",
        "medium",
        "Describe a photo or picture that you like a lot.",
        P2_HINT,
        ["what it shows", "where you took it or where you saw it", "when you took or saw it", "and explain why you like it"],
      ),
      q("p3-manyphotos", 3, "Photos and technology", "medium", "Why do people take so many photos today?", P3_OPINION),
      q("p3-screens", 3, "Reading habits", "medium", "Is reading on a screen different from reading on paper?", "Compare the two. Use a clear example."),
      q("p3-memories", 3, "Memory and photos", "hard", "Do photos help people remember the past, or do they change how we remember it?", P3_BOTH),
    ],
    now,
  );
}

function shoppingTest(now: string): PracticeTest {
  return makeTest(
    "shopping-neighbours-routines",
    "Shopping, neighbours and routines",
    "A seven-question mock test about shopping, neighbours, mornings and a shop you like.",
    "daily",
    [
      q("p1-shops", 1, "Shopping", "easy", "Do you like going to shops or shopping online?", "Pick one. Give one reason."),
      q("p1-neighbours", 1, "Neighbours", "easy", "Do you know your neighbours well?", "Answer directly. Add one short detail."),
      q("p1-mornings", 1, "Daily routine", "easy", "What is one thing you do every morning?", "Say what it is. Add why you do it."),
      q(
        "p2-shop",
        2,
        "A shop you like",
        "medium",
        "Describe a shop or market you often visit.",
        P2_HINT,
        ["where it is", "what it sells", "how often you go there", "and explain why you like it"],
      ),
      q("p3-onlineshop", 3, "Shopping and technology", "medium", "Why do many people prefer to shop online today?", P3_OPINION),
      q("p3-neighbourhood", 3, "Neighbours and community", "medium", "How can good neighbours make a neighbourhood better?", P3_OPINION),
      q("p3-freetime", 3, "Time and modern life", "hard", "Do people have more free time now than in the past?", P3_BOTH),
    ],
    now,
  );
}

function healthTest(now: string): PracticeTest {
  return makeTest(
    "health-sport-balance",
    "Health, sport and balance",
    "A seven-question mock test about exercise, sleep, healthy food and a sport you enjoy.",
    "daily",
    [
      q("p1-exercise", 1, "Exercise", "easy", "How often do you exercise or play a sport?", "Say how often. Name the activity."),
      q("p1-sleep", 1, "Sleep", "easy", "How many hours do you usually sleep at night?", "Answer directly. Say how you feel the next day."),
      q("p1-healthyfood", 1, "Healthy food", "easy", "What food do you eat to stay healthy?", "Name one or two foods. Give a short reason."),
      q(
        "p2-sport",
        2,
        "A sport you enjoy",
        "medium",
        "Describe a sport or healthy activity you enjoy.",
        P2_HINT,
        ["what it is", "when you started it", "how often you do it", "and explain why you enjoy it"],
      ),
      q("p3-busyhealth", 3, "Health and busy lives", "medium", "Why do some people find it hard to stay healthy in a busy city?", P3_OPINION),
      q("p3-sportskills", 3, "Sport and children", "medium", "Should schools give children more time for sport and exercise?", P3_BOTH),
      q("p3-healthtech", 3, "Health and technology", "hard", "How might technology change the way people look after their health?", P3_EXAMPLE),
    ],
    now,
  );
}

function studyTest(now: string): PracticeTest {
  return makeTest(
    "study-school-future",
    "Study, school and future plans",
    "A seven-question mock test about school subjects, study habits, a teacher who helped you and future plans.",
    "work",
    [
      q("p1-subject", 1, "School subjects", "easy", "What subject did you enjoy most at school?", "Name the subject. Say why you liked it."),
      q("p1-studyalone", 1, "Study habits", "medium", "Do you study better alone or with friends?", "Pick one. Give one clear reason."),
      q("p1-futurelearn", 1, "Future plans", "easy", "What is one thing you want to learn in the future?", "Name the skill. Say why it matters to you."),
      q(
        "p2-teacher",
        2,
        "A helpful teacher",
        "medium",
        "Describe a teacher or class that helped you a lot.",
        P2_HINT,
        ["who the teacher was or what the class was", "what you learned there", "how it helped you", "and explain why you remember it"],
      ),
      q("p3-studyblocks", 3, "How people study", "medium", "Is it better to study for a long time or in short blocks?", P3_BOTH),
      q("p3-practical", 3, "School and skills", "medium", "Should students learn more practical skills at school?", P3_BOTH),
      q("p3-onlineschools", 3, "The future of schools", "hard", "How will online learning change schools in the future?", P3_EXAMPLE),
    ],
    now,
  );
}

function holidaysTest(now: string): PracticeTest {
  return makeTest(
    "holidays-places-food",
    "Holidays, places and food",
    "A seven-question mock test about holiday plans, beaches and mountains, local food and a future trip.",
    "travel",
    [
      q("p1-holiday", 1, "Holidays", "easy", "What is your favourite way to spend a holiday?", "Name the activity. Say why you like it."),
      q("p1-beachmountain", 1, "Places to visit", "easy", "Do you prefer the beach or the mountains?", "Pick one. Give a short reason."),
      q("p1-travelfood", 1, "Food and travel", "easy", "What food do you like to eat when you travel?", "Name the dish. Say where you tried it."),
      q(
        "p2-futuretrip",
        2,
        "A future trip",
        "medium",
        "Describe a holiday or trip you would like to take in the future.",
        P2_HINT,
        ["where you want to go", "who you want to go with", "what you want to do there", "and explain why you want this trip"],
      ),
      q("p3-whytravel", 3, "Travel and people", "easy", "Why do many people travel to other countries?", P3_OPINION),
      q("p3-tourism", 3, "Tourism and local life", "hard", "How has tourism changed small towns and beaches?", P3_EXAMPLE),
      q("p3-travelbooks", 3, "Travel and learning", "medium", "Do people learn more from travel or from books?", P3_BOTH),
    ],
    now,
  );
}

function weatherTest(now: string): PracticeTest {
  return makeTest(
    "neighbourhood-weather-nature",
    "Neighbourhood, weather and nature",
    "A seven-question mock test about local weather, green space, how people move around and a time weather changed your plans.",
    "city",
    [
      q("p1-weather", 1, "Weather", "easy", "What do you like about the weather in your area?", "Say one thing. Add why you like it."),
      q("p1-greenspace", 1, "Green space", "easy", "Is there a lot of green space near your home?", "Answer directly. Say where it is."),
      q("p1-walkdrive", 1, "Getting around", "easy", "Do people in your area walk more or drive more?", "Pick one. Add a short reason."),
      q(
        "p2-weatherplans",
        2,
        "Weather and plans",
        "medium",
        "Describe a time the weather changed your plans.",
        P2_HINT,
        ["when it was", "what the weather was like", "what you planned to do", "and explain what you did instead"],
      ),
      q("p3-countryside", 3, "City and countryside", "medium", "Why do some people prefer to live in the countryside?", P3_OPINION),
      q("p3-cleancities", 3, "Keeping cities clean", "easy", "What can people do to keep their cities clean?", "Suggest one or two ideas. Explain how each one helps."),
      q("p3-climate", 3, "Climate and daily life", "hard", "How might climate change affect daily life in the future?", P3_EXAMPLE),
    ],
    now,
  );
}

function musicTest(now: string): PracticeTest {
  return makeTest(
    "music-films-freetime",
    "Music, films and free time",
    "A seven-question mock test about music, films, time with friends and a film or song you remember.",
    "hobbies",
    [
      q("p1-music", 1, "Music", "easy", "What kind of music do you like?", "Name the type. Say when you listen to it."),
      q("p1-cinema", 1, "Films", "easy", "Do you prefer watching films at home or at the cinema?", "Pick one. Give one reason."),
      q("p1-friends", 1, "Free time", "easy", "What do you do with friends in your free time?", "Give one or two activities."),
      q(
        "p2-film",
        2,
        "A film or song",
        "medium",
        "Describe a film or song that you remember well.",
        P2_HINT,
        ["what it is", "when you first saw or heard it", "what it is about", "and explain why you remember it"],
      ),
      q("p3-foreignfilms", 3, "Films and culture", "medium", "Why do people enjoy watching films from other countries?", P3_OPINION),
      q("p3-musicages", 3, "Music and generations", "easy", "Do young people and older people like the same music?", P3_BOTH),
      q("p3-artsschool", 3, "Art and music at school", "hard", "Should schools give students more time for art and music?", P3_BOTH),
    ],
    now,
  );
}

function technologyTest(now: string): PracticeTest {
  return makeTest(
    "technology-online-life",
    "Technology and online life",
    "A seven-question mock test about phones, apps, online news and a device you use every day.",
    "technology",
    [
      q("p1-phonehours", 1, "Phones", "easy", "How many hours a day do you use your phone?", "Answer honestly. Say what you use it for."),
      q("p1-app", 1, "Apps", "easy", "What app do you use most often?", "Name the app. Say why it is useful."),
      q("p1-news", 1, "News", "easy", "Do you prefer to read news online or in print?", "Pick one. Give a short reason."),
      q(
        "p2-device",
        2,
        "A device you use",
        "medium",
        "Describe a piece of technology you use every day.",
        P2_HINT,
        ["what it is", "when you got it", "how you use it", "and explain why it is important to you"],
      ),
      q("p3-newsnet", 3, "News and the internet", "medium", "How has the internet changed the way people get news?", P3_EXAMPLE),
      q("p3-socialmedia", 3, "Social media and people", "hard", "Are people more or less social because of social media?", P3_BOTH),
      q("p3-screenskids", 3, "Children and screens", "medium", "What can parents do to help children use screens well?", P3_OPINION),
    ],
    now,
  );
}

function communicationTest(now: string): PracticeTest {
  return makeTest(
    "technology-communication",
    "Communication and the internet",
    "A seven-question mock test about texting and calling, old friends, a time technology helped you and the future of communication.",
    "technology",
    [
      q("p1-textcall", 1, "Texting and calling", "easy", "Do you prefer texting or calling people?", "Pick one. Give one clear reason."),
      q("p1-email", 1, "Email", "easy", "Do you use email often?", "Answer directly. Say who you write to."),
      q("p1-oldfriends", 1, "Friends", "easy", "How do you keep in touch with old friends?", "Name one or two ways."),
      q(
        "p2-techhelp",
        2,
        "Technology helps",
        "medium",
        "Describe a time when technology helped you a lot.",
        P2_HINT,
        ["what happened", "which device or app you used", "how it helped", "and explain how you felt about it"],
      ),
      q("p3-onlinefriends", 3, "Friends online and in person", "medium", "Is it easier to make friends online or in person?", P3_BOTH),
      q("p3-afterwork", 3, "Work and messages", "hard", "Should companies allow workers to answer messages after work?", P3_BOTH),
      q("p3-futuretalk", 3, "The future of communication", "hard", "How will people communicate in ten years?", P3_EXAMPLE),
    ],
    now,
  );
}

function familyFestivalsTest(now: string): PracticeTest {
  return makeTest(
    "festivals-traditions-family",
    "Festivals, traditions and family",
    "A seven-question mock test about family traditions, New Year, big family meals and a celebration you enjoyed.",
    "culture",
    [
      q("p1-tradition", 1, "Family traditions", "easy", "What is an important family tradition for you?", "Name the tradition. Say when it happens."),
      q("p1-familymeal", 1, "Family meals", "easy", "Do you like big family meals?", "Answer directly. Add one reason."),
      q("p1-newyear", 1, "New Year", "easy", "What do people in your country do on New Year?", "Give one or two activities."),
      q(
        "p2-festival",
        2,
        "A celebration you enjoyed",
        "medium",
        "Describe a festival or celebration that you enjoyed.",
        P2_HINT,
        ["when and where it was", "who you were with", "what you did", "and explain why you enjoyed it"],
      ),
      q("p3-oldtradition", 3, "Traditions today", "medium", "Why do people keep old traditions alive?", P3_OPINION),
      q("p3-youngfestival", 3, "Young people and festivals", "medium", "Do young people today care about traditional festivals?", P3_BOTH),
      q("p3-sharefestival", 3, "Festivals and visitors", "hard", "Is it good for countries to share their festivals with visitors?", P3_BOTH),
    ],
    now,
  );
}

function artCultureTest(now: string): PracticeTest {
  return makeTest(
    "celebrations-art-culture",
    "Art, museums and celebrations",
    "A seven-question mock test about museums, art classes, public events and a work of art or show that impressed you.",
    "culture",
    [
      q("p1-museums", 1, "Museums and art", "easy", "Do you like visiting museums or art galleries?", "Answer directly. Add one reason."),
      q("p1-artclass", 1, "Art at school", "easy", "Did you enjoy art classes at school?", "Say yes or no. Add one short memory."),
      q("p1-publicevents", 1, "Public events", "easy", "What kind of public events happen in your city?", "Name one or two events."),
      q(
        "p2-art",
        2,
        "Art that impressed you",
        "medium",
        "Describe a work of art or a show that impressed you.",
        P2_HINT,
        ["what it was", "where you saw it", "what it was about", "and explain why it impressed you"],
      ),
      q("p3-artmoney", 3, "Art and public money", "hard", "Why should governments spend money on art and museums?", P3_OPINION),
      q("p3-streetart", 3, "Street art and museums", "medium", "Is street art as important as art in museums?", P3_BOTH),
      q("p3-festivalgroups", 3, "Festivals and communities", "medium", "How can festivals bring different groups of people together?", P3_EXAMPLE),
    ],
    now,
  );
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
    shoppingTest(now),
    healthTest(now),
    studyTest(now),
    holidaysTest(now),
    weatherTest(now),
    musicTest(now),
    technologyTest(now),
    communicationTest(now),
    familyFestivalsTest(now),
    artCultureTest(now),
    ...createMoreBuiltInTests(now),
  ];
}

let seedIndex: Map<string, PracticeTest> | null = null;

function seedById(id: string): PracticeTest | undefined {
  if (!seedIndex) {
    seedIndex = new Map(createBuiltInTests().map((test) => [test.id, test]));
  }
  return seedIndex.get(id);
}

/**
 * Fills the subject and question levels for older stored tests.
 * Keeps every admin edit: it only adds fields that are missing.
 */
export function applyBuiltinDefaults(test: PracticeTest): PracticeTest {
  const subject = normalizeSubject(test.subject);
  const seed = seedById(test.id);
  const hasLevels = test.questions.every((question) => question.level);
  if (hasLevels && (subject !== "other" || !seed?.subject)) {
    return subject === test.subject ? test : { ...test, subject };
  }
  const seedQuestions = new Map(
    (seed?.questions ?? []).map((question) => [question.id, question]),
  );
  return {
    ...test,
    subject:
      subject !== "other" ? subject : (seed?.subject ?? "other"),
    questions: test.questions.map((question) => ({
      ...question,
      level:
        question.level ??
        seedQuestions.get(question.id)?.level ??
        defaultLevelForPart(question.part),
    })),
  };
}
