import type { Difficulty, Part, Question } from "@/lib/questions";

import type { PracticeTest, TestSubject } from "./schema";

const P2_HINT = "Use all four prompts. Aim to speak for 90–120 seconds.";
const P3_OPINION = "Give an opinion, explain it, then add an example.";
const P3_BOTH = "State your view, give a reason, and consider the other side.";
const P3_PAST = "Compare the past and now. Use a clear example.";
const P3_IDEAS = "Suggest one or two ideas. Explain how each one helps.";

type PromptSpec = [
  topic: string,
  level: Difficulty,
  prompt: string,
  hint: string,
];

interface SeedSpec {
  id: string;
  title: string;
  summary: string;
  subject: TestSubject;
  p1: PromptSpec[];
  p2: {
    topic: string;
    prompt: string;
    bullets: string[];
    level?: Difficulty;
  };
  p3: PromptSpec[];
}

function seedQuestion(
  testId: string,
  index: number,
  part: Part,
  topic: string,
  level: Difficulty,
  prompt: string,
  hint: string,
  bullets?: string[],
): Question {
  return {
    id: `${testId}-q${index}`,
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

function buildTest(spec: SeedSpec, now: string): PracticeTest {
  const questions: Question[] = [];
  for (const [topic, level, prompt, hint] of spec.p1) {
    questions.push(
      seedQuestion(spec.id, questions.length + 1, 1, topic, level, prompt, hint),
    );
  }
  questions.push(
    seedQuestion(
      spec.id,
      questions.length + 1,
      2,
      spec.p2.topic,
      spec.p2.level ?? "medium",
      spec.p2.prompt,
      P2_HINT,
      spec.p2.bullets,
    ),
  );
  for (const [topic, level, prompt, hint] of spec.p3) {
    questions.push(
      seedQuestion(spec.id, questions.length + 1, 3, topic, level, prompt, hint),
    );
  }
  return {
    id: spec.id,
    title: spec.title,
    summary: spec.summary,
    subject: spec.subject,
    active: true,
    createdAt: now,
    updatedAt: now,
    questions,
  };
}

const MORE_TEST_SPECS: SeedSpec[] = [
  {
    id: "food-cooking-eating",
    title: "Food, cooking and eating out",
    summary:
      "A seven-question mock test about cooking at home, eating out and a dish you learned to make.",
    subject: "daily",
    p1: [
      ["Cooking", "easy", "Do you enjoy cooking at home?", "Answer directly. Say what you like or dislike about it."],
      ["Meals", "easy", "What is a meal you eat very often?", "Name the dish. Say when you eat it."],
      ["Eating out", "medium", "How often do you eat at restaurants or cafés?", "Say how often. Add one reason."],
    ],
    p2: {
      topic: "A dish you learned to cook",
      prompt: "Describe a dish you learned to cook.",
      bullets: ["what the dish is", "who taught you or where you learned it", "how you cook it", "and explain how it turned out"],
    },
    p3: [
      ["Food and health", "medium", "Is home-cooked food always healthier than food from restaurants?", P3_OPINION],
      ["Food waste", "hard", "What can people do to waste less food at home?", P3_IDEAS],
      ["Eating habits", "medium", "How have eating habits in your country changed in recent years?", P3_PAST],
    ],
  },
  {
    id: "clothes-style-shopping",
    title: "Clothes, style and shopping",
    summary:
      "A seven-question mock test about clothes, colours, shopping habits and an item of clothing you like.",
    subject: "daily",
    p1: [
      ["Clothes", "easy", "What kind of clothes do you like to wear every day?", "Name the style. Say why you like it."],
      ["Colours", "easy", "Are there colours you avoid when you buy clothes?", "Answer directly. Give a short reason."],
      ["Shopping", "medium", "Do you prefer to buy clothes in shops or online?", "Pick one. Give one reason."],
    ],
    p2: {
      topic: "An item of clothing you like",
      prompt: "Describe an item of clothing that you like a lot.",
      bullets: ["what it is", "when you got it", "when you wear it", "and explain why you like it"],
    },
    p3: [
      ["Fast fashion", "hard", "Why do people buy new clothes so often today?", P3_OPINION],
      ["Uniforms", "medium", "Should schools or companies have uniforms?", P3_BOTH],
      ["Clothes and money", "medium", "Do people spend too much money on clothes?", P3_OPINION],
    ],
  },
  {
    id: "home-rooms-decoration",
    title: "Homes, rooms and decoration",
    summary:
      "A seven-question mock test about homes, rooms, furniture and a room you like to spend time in.",
    subject: "daily",
    p1: [
      ["Your home", "easy", "What do you like most about the home you live in?", "Name one thing. Say why you like it."],
      ["Favourite room", "easy", "Which room in your home do you use most?", "Name the room. Say what you do there."],
      ["Decoration", "medium", "Do you enjoy decorating your home?", "Answer directly. Add one example."],
    ],
    p2: {
      topic: "A room you like",
      prompt: "Describe a room you like to spend time in.",
      bullets: ["where the room is", "what is in it", "what you do there", "and explain why you like it"],
    },
    p3: [
      ["Small homes", "medium", "Why do many people in cities live in small apartments?", P3_OPINION],
      ["Old and new homes", "hard", "Is it better to live in an old home or a new one?", P3_BOTH],
      ["Homes and work", "medium", "How has working from home changed what people want in a home?", P3_PAST],
    ],
  },
  {
    id: "housework-sharing-chores",
    title: "Housework and sharing chores",
    summary:
      "A seven-question mock test about housework, cleaning routines and a chore you do at home.",
    subject: "daily",
    p1: [
      ["Cleaning", "easy", "How often do you clean your home?", "Say how often. Say what you clean."],
      ["Cooking chores", "easy", "Who usually cooks in your home?", "Name the person. Say what they cook."],
      ["Organising", "medium", "Are you a tidy person?", "Answer directly. Give one example."],
    ],
    p2: {
      topic: "A chore you do",
      prompt: "Describe a housework chore that you do often.",
      bullets: ["what the chore is", "when you do it", "how long it takes", "and explain how you feel about it"],
    },
    p3: [
      ["Sharing chores", "medium", "Is it fair for everyone in a family to share the housework?", P3_OPINION],
      ["Machines at home", "medium", "How have machines changed housework?", P3_PAST],
      ["Children and chores", "hard", "Should children do chores at home?", P3_BOTH],
    ],
  },
  {
    id: "rest-weekends-breaks",
    title: "Rest, weekends and breaks",
    summary:
      "A seven-question mock test about weekends, rest and a break when you felt well rested.",
    subject: "daily",
    p1: [
      ["Weekends", "easy", "What do you usually do at the weekend?", "Give one or two activities."],
      ["Naps", "easy", "Do you take short naps during the day?", "Answer directly. Give a short reason."],
      ["Days off", "medium", "How do you feel when you have a day off?", "Name the feeling. Say what you do."],
    ],
    p2: {
      topic: "A restful break",
      prompt: "Describe a break or holiday when you felt well rested.",
      bullets: ["when it was", "where you were", "what you did", "and explain why it helped you rest"],
    },
    p3: [
      ["Busy lives", "medium", "Why do many people find it hard to rest?", P3_OPINION],
      ["Long weekends", "hard", "Are longer weekends better for workers?", P3_BOTH],
      ["Rest and phones", "medium", "Do phones stop people from resting well?", P3_OPINION],
    ],
  },
  {
    id: "jobs-career-plans",
    title: "Choosing a job and career plans",
    summary:
      "A seven-question mock test about jobs, career choices and a job you would like to try.",
    subject: "work",
    p1: [
      ["Jobs", "easy", "What kind of job would you like to do?", "Name the job. Give one reason."],
      ["Work hours", "medium", "Do you prefer to start work early or late?", "Pick one. Say why."],
      ["Team size", "easy", "Do you prefer a small team or a large company?", "Pick one. Give one reason."],
    ],
    p2: {
      topic: "A job you want to try",
      prompt: "Describe a job you would like to try in the future.",
      bullets: ["what the job is", "what skills it needs", "why it interests you", "and explain how you would prepare for it"],
    },
    p3: [
      ["Changing jobs", "medium", "Why do people change jobs more often than in the past?", P3_PAST],
      ["Pay or interest", "hard", "Is a high salary more important than an interesting job?", P3_BOTH],
      ["Job interviews", "medium", "What makes a job interview successful?", P3_OPINION],
    ],
  },
  {
    id: "teamwork-leaders-work",
    title: "Teamwork and leaders at work",
    summary:
      "A seven-question mock test about teams, leaders and a time you worked with other people.",
    subject: "work",
    p1: [
      ["Teamwork", "easy", "Do you like working in a team?", "Answer directly. Give one reason."],
      ["Leaders", "medium", "What makes a good leader?", "Name one or two qualities."],
      ["Meetings", "easy", "Are meetings useful at work or school?", "Pick one. Add a short reason."],
    ],
    p2: {
      topic: "A team you worked in",
      prompt: "Describe a time you worked in a team to finish a task.",
      bullets: ["what the task was", "who was in the team", "what your role was", "and explain how the task went"],
    },
    p3: [
      ["Team or alone", "medium", "Do people do their best work alone or in teams?", P3_BOTH],
      ["Leaders and ideas", "hard", "Should leaders listen to every idea from their team?", P3_OPINION],
      ["Online teams", "medium", "How has the internet changed teamwork?", P3_PAST],
    ],
  },
  {
    id: "small-business-ideas",
    title: "Small businesses and new ideas",
    summary:
      "A seven-question mock test about small businesses, new ideas and a local shop or company.",
    subject: "work",
    p1: [
      ["Small shops", "easy", "Do you often shop at small local shops?", "Answer directly. Say what you buy."],
      ["Starting a business", "medium", "Would you like to start your own business?", "Pick one. Give one reason."],
      ["New ideas", "easy", "Where do people in your country get new ideas for business?", "Give one or two sources."],
    ],
    p2: {
      topic: "A small business you know",
      prompt: "Describe a small business in your area that you like.",
      bullets: ["what it sells", "where it is", "who runs it", "and explain why you like it"],
    },
    p3: [
      ["Small or big", "medium", "Why do some people prefer small shops to big companies?", P3_OPINION],
      ["Young owners", "hard", "Is it easier for young people to start a business today than in the past?", P3_PAST],
      ["Learning from failure", "medium", "What can people learn when a business fails?", P3_OPINION],
    ],
  },
  {
    id: "office-rules-culture",
    title: "Office rules and work culture",
    summary:
      "A seven-question mock test about workplace rules, breaks and a place where you would like to work.",
    subject: "work",
    p1: [
      ["Office rules", "easy", "What rules are important in a workplace?", "Name one or two rules."],
      ["Breaks at work", "easy", "How many breaks do people need in a work day?", "Answer directly. Give one reason."],
      ["Quiet places", "medium", "Do you work better in a quiet place?", "Answer directly. Add one example."],
    ],
    p2: {
      topic: "A good workplace",
      prompt: "Describe a place where you would like to work.",
      bullets: ["where it would be", "what the office would look like", "what the people would be like", "and explain why it would suit you"],
    },
    p3: [
      ["Strict rules", "hard", "Do strict rules help workers or limit them?", P3_BOTH],
      ["Flexible offices", "medium", "Why do some companies allow casual clothes and flexible hours?", P3_OPINION],
      ["Workplace stress", "medium", "What can companies do to reduce stress at work?", P3_IDEAS],
    ],
  },
  {
    id: "part-time-work-students",
    title: "Part-time work and students",
    summary:
      "A seven-question mock test about part-time jobs, students and time for work and study.",
    subject: "work",
    p1: [
      ["Part-time jobs", "easy", "Do many students in your country have part-time jobs?", "Answer directly. Add one example."],
      ["Pocket money", "easy", "How do young people get money for their free time?", "Name one or two ways."],
      ["Work and study", "medium", "Is it hard to work and study at the same time?", "Answer directly. Give one reason."],
    ],
    p2: {
      topic: "A part-time job",
      prompt: "Describe a part-time job you had or would like to have.",
      bullets: ["what the job is", "when you did it or when you would do it", "what tasks you did", "and explain what you learned from it"],
    },
    p3: [
      ["Students and work", "medium", "Should students work while they study?", P3_BOTH],
      ["Experience or lessons", "hard", "Is work experience more useful than classroom lessons?", P3_BOTH],
      ["Money skills", "medium", "How can young people learn to manage money?", P3_OPINION],
    ],
  },
  {
    id: "trains-planes-journeys",
    title: "Trains, planes and long journeys",
    summary:
      "A seven-question mock test about long journeys, transport and a journey you remember.",
    subject: "travel",
    p1: [
      ["Trains", "easy", "Do you enjoy travelling by train?", "Answer directly. Give one reason."],
      ["Planes", "medium", "Do you feel excited or nervous about flying?", "Pick one. Say why."],
      ["Long trips", "easy", "What do you do to pass the time on a long journey?", "Give one or two activities."],
    ],
    p2: {
      topic: "A long journey",
      prompt: "Describe a long journey that you remember.",
      bullets: ["where you went", "how you travelled", "what happened on the way", "and explain why you remember it"],
    },
    p3: [
      ["Trains or planes", "medium", "Is it better to travel long distances by train or by plane?", P3_BOTH],
      ["Travel costs", "hard", "Should train travel be cheaper than flying?", P3_OPINION],
      ["Future travel", "medium", "How will people travel long distances in the future?", P3_PAST],
    ],
  },
  {
    id: "hotels-camping-stays",
    title: "Hotels, camping and places to stay",
    summary:
      "A seven-question mock test about places to stay, camping and a stay you enjoyed.",
    subject: "travel",
    p1: [
      ["Places to stay", "easy", "Do you prefer hotels or small guest houses?", "Pick one. Give one reason."],
      ["Camping", "easy", "Would you like to go camping?", "Answer directly. Say why or why not."],
      ["Staying with family", "medium", "Do you enjoy staying with family when you travel?", "Answer directly. Add one example."],
    ],
    p2: {
      topic: "A place you stayed",
      prompt: "Describe a place where you stayed during a trip.",
      bullets: ["where it was", "who you were with", "what the room or place was like", "and explain why you remember it"],
    },
    p3: [
      ["Big hotels", "medium", "How do big hotels change small towns?", P3_OPINION],
      ["Cheap travel", "hard", "Is cheap travel good for local people?", P3_BOTH],
      ["Holidays at home", "medium", "Why do some people prefer holidays at home?", P3_OPINION],
    ],
  },
  {
    id: "tourist-sights-guides",
    title: "Tourist sights and local guides",
    summary:
      "A seven-question mock test about famous places, tour guides and a sight worth seeing.",
    subject: "travel",
    p1: [
      ["Famous places", "easy", "What famous place do visitors go to in your country?", "Name the place. Say what people do there."],
      ["Tour guides", "medium", "Do you like exploring a new city alone or with a guide?", "Pick one. Give one reason."],
      ["Photos at sights", "easy", "Do people take too many photos at famous places?", "Answer directly. Say why or why not."],
    ],
    p2: {
      topic: "A sight worth seeing",
      prompt: "Describe a place in your country that visitors should see.",
      bullets: ["where it is", "what it looks like", "what visitors can do there", "and explain why you recommend it"],
    },
    p3: [
      ["Sights and crowds", "medium", "What problems do famous places have with too many tourists?", P3_OPINION],
      ["Guides or apps", "hard", "Will phone apps replace human tour guides?", P3_PAST],
      ["Local culture", "medium", "How can visitors learn about local culture?", P3_IDEAS],
    ],
  },
  {
    id: "souvenirs-local-crafts",
    title: "Souvenirs, gifts and local crafts",
    summary:
      "A seven-question mock test about souvenirs, gifts and things made by hand.",
    subject: "travel",
    p1: [
      ["Souvenirs", "easy", "Do you buy souvenirs when you travel?", "Answer directly. Say what you usually buy."],
      ["Gifts", "easy", "What is a good gift to bring home for friends?", "Name one or two ideas."],
      ["Handmade things", "medium", "Do you like things made by hand?", "Answer directly. Give one example."],
    ],
    p2: {
      topic: "A handmade object",
      prompt: "Describe a handmade object or souvenir that you have.",
      bullets: ["what it is", "where it came from", "when you got it", "and explain why you keep it"],
    },
    p3: [
      ["Souvenirs and money", "medium", "Why do tourists spend money on small souvenirs?", P3_OPINION],
      ["Crafts and machines", "hard", "Are handmade products more valuable than machine-made ones?", P3_BOTH],
      ["Tourist markets", "medium", "How do markets help local people?", P3_OPINION],
    ],
  },
  {
    id: "buses-metros-transport",
    title: "Buses, metros and city transport",
    summary:
      "A seven-question mock test about public transport, traffic and how city people move.",
    subject: "city",
    p1: [
      ["Buses", "easy", "Do many people use buses in your city?", "Answer directly. Add one reason."],
      ["Metros", "medium", "Would you like a metro line near your home?", "Answer directly. Say why."],
      ["Waiting", "easy", "What do people do while they wait for transport?", "Give one or two activities."],
    ],
    p2: {
      topic: "A public transport trip",
      prompt: "Describe a journey you took on public transport.",
      bullets: ["where you went", "what transport you used", "what the journey was like", "and explain why you remember it"],
    },
    p3: [
      ["Cars in the centre", "medium", "Should cities limit the number of cars in the centre?", P3_BOTH],
      ["Cheaper transport", "medium", "How can cities make public transport cheaper for everyone?", P3_IDEAS],
      ["Busy transport", "hard", "How can transport stay safe and comfortable when it is very busy?", P3_OPINION],
    ],
  },
  {
    id: "housing-city-living",
    title: "Housing and city living",
    summary:
      "A seven-question mock test about housing, high-rise flats and a home in the city.",
    subject: "city",
    p1: [
      ["City housing", "easy", "What kind of housing is common in your city?", "Name one or two types."],
      ["High-rise flats", "medium", "Would you like to live in a very tall building?", "Pick one. Give one reason."],
      ["Rent", "medium", "Is rent expensive where you live?", "Answer directly. Say why."],
    ],
    p2: {
      topic: "A home in the city",
      prompt: "Describe a home or apartment in your city that you like.",
      bullets: ["where it is", "what it looks like", "what is near it", "and explain why you like it"],
    },
    p3: [
      ["Buying a home", "hard", "Why is it hard for young people to buy a home in big cities?", P3_OPINION],
      ["Taller or wider", "medium", "Should cities build taller buildings or spread outwards?", P3_BOTH],
      ["Flats and gardens", "medium", "Do people in flats miss gardens, and what can cities do about it?", P3_OPINION],
    ],
  },
  {
    id: "public-places-libraries",
    title: "Public places and libraries",
    summary:
      "A seven-question mock test about public places, libraries and free spaces for everyone.",
    subject: "city",
    p1: [
      ["Libraries", "easy", "Do you use libraries?", "Answer directly. Say when and why."],
      ["Public squares", "easy", "Are there open squares or plazas in your city?", "Answer directly. Say what happens there."],
      ["Community centres", "medium", "Are community centres useful for people?", "Answer directly. Add one example."],
    ],
    p2: {
      topic: "A public place you like",
      prompt: "Describe a public place in your city where people like to meet.",
      bullets: ["where it is", "what is there", "who goes there", "and explain why you like it"],
    },
    p3: [
      ["Public money", "medium", "How should governments spend money on public places?", P3_IDEAS],
      ["Libraries in the future", "hard", "Will libraries still be needed in the future?", P3_PAST],
      ["Free spaces", "medium", "Why do cities need free places for everyone?", P3_OPINION],
    ],
  },
  {
    id: "roads-bikes-safety",
    title: "Roads, bikes and road safety",
    summary:
      "A seven-question mock test about roads, cycling, safety and how cities can be safer.",
    subject: "city",
    p1: [
      ["Cycling", "easy", "Is cycling popular in your area?", "Answer directly. Add one reason."],
      ["Road safety", "easy", "Do drivers in your city drive safely?", "Answer directly. Give one example."],
      ["Crossing roads", "medium", "What is dangerous about crossing busy roads?", "Name one or two dangers."],
    ],
    p2: {
      topic: "A route you use",
      prompt: "Describe a road or route that you use often.",
      bullets: ["where it is", "what is along it", "why you use it", "and explain what you would improve about it"],
    },
    p3: [
      ["More bikes", "medium", "How can cities get more people to ride bikes?", P3_IDEAS],
      ["Speed limits", "hard", "Should cities lower speed limits in all streets?", P3_BOTH],
      ["Self-driving cars", "medium", "What will change when cars drive themselves?", P3_PAST],
    ],
  },
  {
    id: "pets-animal-care",
    title: "Pets and animal care",
    summary:
      "A seven-question mock test about pets, zoo animals and looking after animals.",
    subject: "hobbies",
    p1: [
      ["Pets", "easy", "What pet would you like to have?", "Name the animal. Give one reason."],
      ["Animals and children", "easy", "Do children learn anything from having a pet?", "Answer directly. Add one example."],
      ["Zoos", "medium", "Do zoos help or hurt animals?", "Pick one. Give one reason."],
    ],
    p2: {
      topic: "A pet or animal you know",
      prompt: "Describe a pet or animal that you know well.",
      bullets: ["what animal it is", "whose pet it is or where it lives", "what it looks like and does", "and explain why you like it"],
    },
    p3: [
      ["Pets in flats", "medium", "Should cities allow all kinds of pets in apartments?", P3_BOTH],
      ["Wild animals", "hard", "What can people do to protect wild animals near cities?", P3_IDEAS],
      ["Animal parks", "medium", "Are animal parks good for children?", P3_OPINION],
    ],
  },
  {
    id: "board-games-puzzles",
    title: "Board games and puzzles",
    summary:
      "A seven-question mock test about games, puzzles, winning and playing with friends.",
    subject: "hobbies",
    p1: [
      ["Games", "easy", "Did you play board games as a child?", "Answer directly. Name one game."],
      ["Puzzles", "easy", "Do you enjoy puzzles or word games?", "Answer directly. Say how often."],
      ["Winning", "medium", "Do you like to win when you play games?", "Answer directly. Give a short reason."],
    ],
    p2: {
      topic: "A game you enjoy",
      prompt: "Describe a game that you enjoy playing.",
      bullets: ["what the game is", "who you play it with", "how it is played", "and explain why you enjoy it"],
    },
    p3: [
      ["Games and thinking", "medium", "Do games teach people useful skills?", P3_OPINION],
      ["Board or computer games", "medium", "Are board games better than computer games for young people?", P3_BOTH],
      ["Online games", "hard", "How have online games changed the way people play together?", P3_PAST],
    ],
  },
  {
    id: "drawing-painting-creativity",
    title: "Drawing, painting and creativity",
    summary:
      "A seven-question mock test about drawing, painting and a creative hobby.",
    subject: "hobbies",
    p1: [
      ["Drawing", "easy", "Do you like to draw or paint?", "Answer directly. Say why or why not."],
      ["Art at home", "easy", "Where do people keep paintings or pictures at home?", "Say where. Add one example."],
      ["Creative hobbies", "medium", "What creative hobby would you like to try?", "Name the hobby. Give one reason."],
    ],
    p2: {
      topic: "A creative activity",
      prompt: "Describe a creative activity you enjoy or would like to try.",
      bullets: ["what the activity is", "what you need for it", "when you do it or would do it", "and explain why it interests you"],
    },
    p3: [
      ["Art and school", "medium", "Should children draw and paint more at school?", P3_OPINION],
      ["Art and technology", "hard", "Has technology made people more or less creative?", P3_BOTH],
      ["Local artists", "medium", "Why should cities support local artists?", P3_OPINION],
    ],
  },
  {
    id: "gardening-growing-plants",
    title: "Gardening and growing plants",
    summary:
      "A seven-question mock test about plants, gardens, balcony flowers and growing food.",
    subject: "hobbies",
    p1: [
      ["Plants at home", "easy", "Do you have any plants at home?", "Answer directly. Name one or two plants."],
      ["Gardens", "easy", "Did you visit a garden when you were a child?", "Say where. Add one memory."],
      ["Growing food", "medium", "Would you like to grow your own vegetables?", "Answer directly. Give one reason."],
    ],
    p2: {
      topic: "A plant or garden",
      prompt: "Describe a plant or garden that you like.",
      bullets: ["where it is", "what it looks like", "how it is cared for", "and explain why you like it"],
    },
    p3: [
      ["Green roofs", "medium", "Should cities have more gardens and green roofs?", P3_OPINION],
      ["Growing food at home", "medium", "Is growing food at home a good idea for families today?", P3_BOTH],
      ["Time in gardens", "hard", "Why do people feel better after time in a garden?", P3_OPINION],
    ],
  },
  {
    id: "collecting-collections",
    title: "Collecting and collections",
    summary:
      "A seven-question mock test about collections, old objects and things people keep.",
    subject: "hobbies",
    p1: [
      ["Collecting", "easy", "Did you collect anything when you were young?", "Name it. Say why you liked it."],
      ["Keeping things", "medium", "Do you find it hard to throw old things away?", "Answer directly. Add one example."],
      ["Special objects", "easy", "What is one object you keep because it is special?", "Name the object. Say why."],
    ],
    p2: {
      topic: "A collection",
      prompt: "Describe a collection or set of things that someone keeps.",
      bullets: ["what is in it", "who keeps it", "how it started", "and explain why it is special"],
    },
    p3: [
      ["Collecting today", "medium", "Why do fewer young people collect things today?", P3_OPINION],
      ["Museums", "hard", "Should museums keep old objects for the public?", P3_BOTH],
      ["Value of old things", "medium", "What makes an old object valuable?", P3_OPINION],
    ],
  },
  {
    id: "ai-robots-future",
    title: "AI, robots and the future",
    summary:
      "A seven-question mock test about artificial intelligence, robots and the jobs of the future.",
    subject: "technology",
    p1: [
      ["Robots", "easy", "Have you seen a real robot?", "Answer directly. Say where and what it did."],
      ["AI helpers", "medium", "Do you use any AI tools?", "Name one. Say what you use it for."],
      ["Future jobs", "easy", "What job do you think robots will do first?", "Name the job. Give a short reason."],
    ],
    p2: {
      topic: "A useful machine",
      prompt: "Describe a machine or robot that would be useful in your life.",
      bullets: ["what it would do", "where it would work", "how it would help you", "and explain why you want it"],
    },
    p3: [
      ["AI and work", "hard", "Will AI take many jobs in the next ten years?", P3_OPINION],
      ["Trusting AI", "medium", "Should people trust advice from AI?", P3_BOTH],
      ["AI at school", "medium", "How should schools teach students to use AI?", P3_IDEAS],
    ],
  },
  {
    id: "online-safety-privacy",
    title: "Online safety and privacy",
    summary:
      "A seven-question mock test about passwords, privacy, scam messages and staying safe online.",
    subject: "technology",
    p1: [
      ["Passwords", "easy", "How do you remember your passwords?", "Say how. Add one example."],
      ["Online privacy", "medium", "Do you worry about your personal data online?", "Answer directly. Give one reason."],
      ["Scam messages", "easy", "Do people in your country get scam messages?", "Answer directly. Say what they ask for."],
    ],
    p2: {
      topic: "Staying safe online",
      prompt: "Describe a time you or someone you know avoided an online problem.",
      bullets: ["what the problem was", "how you noticed it", "what you did", "and explain what you learned"],
    },
    p3: [
      ["Safety education", "medium", "Whose job is it to teach people about online safety?", P3_OPINION],
      ["Rules for companies", "hard", "Should governments make strict rules for big technology companies?", P3_BOTH],
      ["Privacy in the future", "medium", "How will people protect their privacy in the future?", P3_PAST],
    ],
  },
  {
    id: "video-games-online-play",
    title: "Video games and online play",
    summary:
      "A seven-question mock test about games, online teams, game time and a game you like.",
    subject: "technology",
    p1: [
      ["Video games", "easy", "Do you play video games?", "Answer directly. Name one game."],
      ["Playing together", "medium", "Do you prefer to play games alone or with other people?", "Pick one. Give one reason."],
      ["Game time", "easy", "How much time do young people spend on games?", "Answer directly. Say how you know."],
    ],
    p2: {
      topic: "A game you like",
      prompt: "Describe a video game or phone game that you enjoy.",
      bullets: ["what the game is", "when you started playing it", "how you play it", "and explain why you like it"],
    },
    p3: [
      ["Games and health", "hard", "Do video games cause problems for young people?", P3_BOTH],
      ["Games as sport", "medium", "Are competitive video games real sports?", P3_BOTH],
      ["Games and learning", "medium", "Can games help children learn at school?", P3_OPINION],
    ],
  },
  {
    id: "smart-homes-machines",
    title: "Smart homes and machines at home",
    summary:
      "A seven-question mock test about smart devices, household machines and the homes of the future.",
    subject: "technology",
    p1: [
      ["Smart devices", "easy", "Do you use any smart devices at home?", "Name one. Say what it does."],
      ["Household machines", "medium", "Which machine at home do you use most?", "Name it. Say when you use it."],
      ["Future homes", "easy", "What would you like a smart home to do for you?", "Give one or two ideas."],
    ],
    p2: {
      topic: "A machine at home",
      prompt: "Describe a machine at home that is useful to you.",
      bullets: ["what it is", "how often you use it", "what it does", "and explain why it is useful"],
    },
    p3: [
      ["Smart homes and privacy", "hard", "Is a smart home safe and private?", P3_BOTH],
      ["Machines and time", "medium", "Do machines at home save people time?", P3_OPINION],
      ["Waiting to buy", "medium", "Why do some people wait before they buy new devices?", P3_OPINION],
    ],
  },
  {
    id: "online-videos-creators",
    title: "Online videos and creators",
    summary:
      "A seven-question mock test about online videos, content creators and watching in your free time.",
    subject: "technology",
    p1: [
      ["Watching videos", "easy", "What kind of videos do you watch online?", "Name one or two types."],
      ["Making videos", "medium", "Would you like to make videos for other people?", "Answer directly. Give one reason."],
      ["Short videos", "easy", "Why are short videos so popular?", "Give one reason."],
    ],
    p2: {
      topic: "An online video you like",
      prompt: "Describe an online video that you enjoyed.",
      bullets: ["what it was about", "where you saw it", "who made it", "and explain why you liked it"],
    },
    p3: [
      ["Creators and money", "medium", "How do online creators earn money?", P3_OPINION],
      ["Children and videos", "hard", "Should children be allowed to watch any online video?", P3_BOTH],
      ["Videos or books", "medium", "Do people learn more from videos than from books?", P3_BOTH],
    ],
  },
  {
    id: "books-writers-stories",
    title: "Books, writers and stories",
    summary:
      "A seven-question mock test about books, writers, stories from childhood and reading today.",
    subject: "culture",
    p1: [
      ["Stories", "easy", "What kind of stories did you like as a child?", "Name the kind. Say why."],
      ["Writers", "medium", "Is there a writer from your country you like?", "Name the writer. Say what they write."],
      ["Book shops", "easy", "Do you like looking around book shops?", "Answer directly. Add one reason."],
    ],
    p2: {
      topic: "A book or story you liked",
      prompt: "Describe a book or story that you enjoyed.",
      bullets: ["what it was about", "who told it or wrote it", "what happened in it", "and explain why you liked it"],
    },
    p3: [
      ["Books and films", "medium", "Are books always better than films?", P3_BOTH],
      ["Reading today", "hard", "Do people read fewer books because of the internet?", P3_BOTH],
      ["Writing about your life", "medium", "Why do people write stories about their own lives?", P3_OPINION],
    ],
  },
  {
    id: "weddings-family-ceremonies",
    title: "Weddings and family ceremonies",
    summary:
      "A seven-question mock test about weddings, family ceremonies and special days.",
    subject: "culture",
    p1: [
      ["Weddings", "easy", "What happens at a wedding in your country?", "Describe one or two traditions."],
      ["Family parties", "easy", "Do you enjoy family parties?", "Answer directly. Add one reason."],
      ["Special days", "medium", "What is a special day for people in your area?", "Name the day. Say what people do."],
    ],
    p2: {
      topic: "A family ceremony",
      prompt: "Describe a family ceremony or celebration that you went to.",
      bullets: ["what the ceremony was for", "when it happened", "what people did", "and explain how you felt during it"],
    },
    p3: [
      ["Wedding costs", "hard", "Should families spend a lot of money on weddings?", P3_OPINION],
      ["Simple ceremonies", "medium", "Why do some young people want shorter, simpler ceremonies?", P3_OPINION],
      ["Visitors and festivals", "medium", "How can visitors join local festivals politely?", P3_IDEAS],
    ],
  },
  {
    id: "handicrafts-traditional-skills",
    title: "Handicrafts and traditional skills",
    summary:
      "A seven-question mock test about handmade objects, traditional skills and crafts in your area.",
    subject: "culture",
    p1: [
      ["Handicrafts", "easy", "Are there traditional crafts in your area?", "Name one. Say what people make."],
      ["Learning skills", "medium", "Do young people still learn traditional skills?", "Answer directly. Give one example."],
      ["Buying crafts", "easy", "Do people in your country buy handmade products?", "Answer directly. Name one or two products."],
    ],
    p2: {
      topic: "A traditional skill",
      prompt: "Describe a traditional skill or craft from your country.",
      bullets: ["what it is", "what people make with it", "who learns it today", "and explain why it is important"],
    },
    p3: [
      ["Crafts and tourists", "medium", "How does tourism help traditional crafts?", P3_OPINION],
      ["Machines and tradition", "hard", "Can machines and new technology keep old crafts alive?", P3_BOTH],
      ["Crafts at school", "medium", "Should schools teach traditional skills?", P3_BOTH],
    ],
  },
  {
    id: "languages-local-culture",
    title: "Languages and local culture",
    summary:
      "A seven-question mock test about local languages, learning English and words from other cultures.",
    subject: "culture",
    p1: [
      ["Local languages", "easy", "What languages do people speak in your country?", "Name one or two languages."],
      ["Learning English", "medium", "Why do people in your country learn English?", "Give one or two reasons."],
      ["Borrowed words", "easy", "Are there English words that people use every day?", "Answer directly. Name one or two."],
    ],
    p2: {
      topic: "A language to learn",
      prompt: "Describe a language or a local dialect that you would like to learn.",
      bullets: ["what it is", "who speaks it", "how you would learn it", "and explain why you want to learn it"],
    },
    p3: [
      ["Small languages", "hard", "Are small languages disappearing?", P3_OPINION],
      ["Language and travel", "medium", "Why do people learn the language of a place before they travel?", P3_OPINION],
      ["Languages at school", "medium", "Should children learn a second language earlier at school?", P3_BOTH],
    ],
  },
  {
    id: "time-planning-day",
    title: "Time and planning your day",
    summary:
      "A seven-question mock test about time, plans, busy days and how people use their hours.",
    subject: "other",
    p1: [
      ["Planning", "easy", "Do you plan your day or take things as they come?", "Pick one. Give one reason."],
      ["Busy days", "medium", "What makes a day feel very busy?", "Name one or two things."],
      ["Being late", "easy", "Are you usually early or late for meetings?", "Answer directly. Say why."],
    ],
    p2: {
      topic: "A busy day",
      prompt: "Describe a day when you had a lot to do.",
      bullets: ["when it was", "what you had to do", "how you managed your time", "and explain how you felt at the end"],
    },
    p3: [
      ["Plans and change", "medium", "Is it better to plan everything or stay flexible?", P3_BOTH],
      ["Time and phones", "hard", "Do phones make people lose track of time?", P3_OPINION],
      ["Early mornings", "medium", "Why do some people do their best work early in the morning?", P3_OPINION],
    ],
  },
  {
    id: "goals-dreams-luck",
    title: "Goals, dreams and luck",
    summary:
      "A seven-question mock test about goals, big dreams and the part luck plays in life.",
    subject: "other",
    p1: [
      ["Goals", "easy", "What is one goal you have this year?", "Name the goal. Say why it matters."],
      ["Dreams", "medium", "Is there something big you dream of doing one day?", "Say what it is. Give one reason."],
      ["Luck", "easy", "Do you believe in luck?", "Answer directly. Give one example."],
    ],
    p2: {
      topic: "A goal you reached",
      prompt: "Describe a goal that you reached and felt proud of.",
      bullets: ["what the goal was", "when you set it", "what you did to reach it", "and explain how you felt after you reached it"],
    },
    p3: [
      ["Success and luck", "hard", "Is success mostly about hard work or luck?", P3_BOTH],
      ["Plans and chances", "medium", "Should people always follow a plan, or say yes to new chances?", P3_BOTH],
      ["Children and goals", "medium", "How can parents help children reach their goals?", P3_OPINION],
    ],
  },
  {
    id: "volunteering-charity",
    title: "Volunteering and charity",
    summary:
      "A seven-question mock test about volunteering, helping others and charity work in your area.",
    subject: "other",
    p1: [
      ["Volunteering", "easy", "Do people in your area volunteer?", "Answer directly. Add one example."],
      ["Charity", "medium", "Is it better to donate money or time?", "Pick one. Give one reason."],
      ["Asking for help", "easy", "Who can you ask for help in your neighbourhood?", "Name one or two people."],
    ],
    p2: {
      topic: "A time you helped others",
      prompt: "Describe a time you did something to help other people.",
      bullets: ["who you helped", "what you did", "when it happened", "and explain how it made you feel"],
    },
    p3: [
      ["Volunteering at work", "hard", "Should companies give workers time to volunteer?", P3_BOTH],
      ["Charity in the future", "medium", "How might people give to charity in the future?", P3_PAST],
      ["Volunteering skills", "medium", "What can young people learn from volunteering?", P3_OPINION],
    ],
  },
];

/** Extra built-in tests added in seed version 4. Each has Part 1, 2 and 3. */
export function createMoreBuiltInTests(
  now: string = new Date().toISOString(),
): PracticeTest[] {
  return MORE_TEST_SPECS.map((spec) => buildTest(spec, now));
}
