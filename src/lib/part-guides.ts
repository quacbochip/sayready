/** Original Vietnamese content for the short /guides/part-1, part-2 and part-3 pages. */

export type QuickPartSlug = "part-1" | "part-2" | "part-3";

export interface PartSample {
  question: string;
  answer: string;
  note: string;
}

export interface PartStrategyStep {
  title: string;
  detail: string;
}

export interface PartGuideData {
  slug: QuickPartSlug;
  partLabel: string;
  intro: string[];
  format: string[];
  timing: { label: string; text: string }[];
  strategy: PartStrategyStep[];
  samples: PartSample[];
  mistakes: PartStrategyStep[];
}

export const PART_GUIDES: readonly PartGuideData[] = [
  {
    slug: "part-1",
    partLabel: "Part 1",
    intro: [
      "Part 1 là phần mở đầu của bài thi nói. Giám khảo hỏi bạn về bản thân và những chủ đề quen thuộc như nơi ở, công việc, việc học, gia đình, sở thích và thói quen hằng ngày. Phần này kéo dài khoảng 4–5 phút trong bài thi thật.",
      "Đây là phần dễ lấy điểm nhất. Bạn không cần ý tưởng cao siêu. Bạn chỉ cần trả lời rõ ràng, tự nhiên và đủ ý.",
    ],
    format: [
      "Giám khảo giới thiệu bản thân và kiểm tra giấy tờ. Bạn trả lời ngắn gọn, lịch sự.",
      "Giám khảo hỏi 3–4 nhóm chủ đề. Mỗi nhóm có 3–4 câu hỏi ngắn.",
      "Câu hỏi thường bắt đầu bằng: Do you…?, What kind of…?, How often do you…?, Did you… when you were a child?",
      "Trong bài thi thử SayThi, Part 1 có 3 câu hỏi và mỗi câu có 30 giây để trả lời.",
    ],
    timing: [
      {
        label: "Bài thi thật",
        text: "Khoảng 4–5 phút cho cả Part 1, gồm nhiều nhóm chủ đề.",
      },
      {
        label: "Bài thi thử SayThi",
        text: "3 câu hỏi, 30 giây cho mỗi câu. Thời gian ngắn giúp bạn luyện phản xạ.",
      },
      {
        label: "Luyện nhanh",
        text: "Mỗi phần một câu, tổng cộng khoảng 4 phút. Hợp khi bạn chỉ có ít thời gian.",
      },
    ],
    strategy: [
      {
        title: "Trả lời trực tiếp",
        detail: "Nói ngay câu trả lời trong câu đầu tiên. Đừng vòng vo hay lặp lại câu hỏi.",
      },
      {
        title: "Thêm lý do",
        detail: "Dùng because, so hoặc since để giải thích vì sao bạn nghĩ vậy.",
      },
      {
        title: "Thêm một ví dụ hoặc chi tiết",
        detail: "Một chi tiết cụ thể như thời gian, địa điểm hay thói quen tốt hơn một câu chung chung.",
      },
      {
        title: "Dùng thì đúng",
        detail: "Hiện tại đơn cho thói quen, hiện tại hoàn thành cho trải nghiệm, quá khứ đơn khi kể chuyện cũ.",
      },
      {
        title: "Giữ 2–3 câu cho mỗi câu hỏi",
        detail: "Trả lời quá ngắn không đủ thông tin để chấm. Trả lời quá dài dễ mất ý.",
      },
    ],
    samples: [
      {
        question: "Where do you live?",
        answer:
          "I live in a small apartment in Da Nang, near the beach. I moved there two years ago for work, and I like it because I can walk to the market in about five minutes.",
        note: "Trả lời trực tiếp, thêm lý do và một chi tiết cụ thể về thời gian.",
      },
      {
        question: "Do you often read books?",
        answer:
          "Not as often as I would like, to be honest. I usually read for twenty minutes before bed, mostly short stories, because they help me relax after a long day.",
        note: "Câu mở đầu tự nhiên (to be honest), có lý do và thói quen rõ ràng.",
      },
      {
        question: "What did you like doing as a child?",
        answer:
          "I loved drawing cartoons. I used to draw with my cousin every afternoon after school, and we made our own little comic books for fun.",
        note: "Dùng quá khứ đơn đúng thì (loved, used to draw, made) khi nói về thời thơ ấu.",
      },
    ],
    mistakes: [
      {
        title: "Trả lời một từ",
        detail: "Những câu như “Yes.” hay “At home.” quá ngắn. Hãy thêm lý do hoặc chi tiết.",
      },
      {
        title: "Dịch từng từ từ tiếng Việt",
        detail: "Câu như “I very like it” nghe không tự nhiên. Hãy nói “I really like it”.",
      },
      {
        title: "Nói như văn viết",
        detail: "Part 1 là cuộc trò chuyện ngắn. Tránh câu quá trang trọng hoặc học thuộc lòng.",
      },
      {
        title: "Sai thì khi nói về quá khứ",
        detail: "Khi được hỏi “Did you…?”, hãy dùng quá khứ đơn: “I went…”, không dùng “I go…”.",
      },
    ],
  },
  {
    slug: "part-2",
    partLabel: "Part 2",
    intro: [
      "Part 2 là phần nói một mình. Giám khảo đưa cho bạn một thẻ ghi chủ đề (cue card). Bạn có 1 phút để chuẩn bị, sau đó nói trong 1 đến 2 phút.",
      "Cue card có 3–4 gạch đầu dòng gợi ý. Dòng cuối thường là “and explain why…”. Hãy trả lời đủ các dòng này.",
    ],
    format: [
      "Bạn nhận cue card và giấy bút để ghi chú trong 1 phút.",
      "Bạn nói liên tục về chủ đề trên thẻ. Giám khảo dừng bạn khi hết 2 phút.",
      "Thẻ thường bắt đầu bằng: Describe a person…, Describe a place… hoặc Describe an experience…",
      "Trong bài thi thử SayThi, Part 2 có 1 phút chuẩn bị và tối đa 2 phút nói.",
    ],
    timing: [
      {
        label: "Chuẩn bị",
        text: "1 phút. Chỉ ghi từ khóa, không viết thành câu.",
      },
      {
        label: "Nói",
        text: "Từ 1 đến 2 phút. Mục tiêu nên là khoảng 1 phút 30 giây trở lên.",
      },
      {
        label: "Bài thi thử SayThi",
        text: "Giống bài thi thật: 1 phút chuẩn bị, tối đa 2 phút nói.",
      },
    ],
    strategy: [
      {
        title: "Dùng 1 phút chuẩn bị thông minh",
        detail: "10 giây đọc kỹ đề, 40 giây ghi 4–5 từ khóa cho từng ý, 10 giây cuối chọn thì chính.",
      },
      {
        title: "Nói theo khung 4 phần",
        detail: "Mở đầu ngắn, thân bài theo các gạch đầu dòng, cảm xúc hoặc lý do, rồi kết một câu.",
      },
      {
        title: "Thêm chi tiết khi hết ý",
        detail: "So sánh với hiện tại, tả thêm người hoặc nơi chốn, hoặc nói cảm xúc của bạn lúc đó.",
      },
      {
        title: "Giữ thì nhất quán",
        detail: "Chuyện đã xảy ra dùng quá khứ đơn. Tả nơi hoặc người hiện tại dùng hiện tại đơn.",
      },
    ],
    samples: [
      {
        question:
          "Describe a place in your city where you like to relax. You should say: where it is, how often you go there, what you do there, and explain why you like it.",
        answer:
          "I would like to talk about a small coffee shop near the river in my city. It is only ten minutes from my home by motorbike, and I go there almost every Sunday morning. I usually order a black coffee and sit by the window, because the view of the boats is really peaceful. Sometimes I bring a book, but often I just watch people passing by and listen to the sound of the water. I like this place because it is quiet, the coffee is cheap, and it gives me a slow start to the week after a busy working week.",
        note: "Trả lời đủ các gạch đầu dòng theo đúng thứ tự và kết bằng câu explain why.",
      },
      {
        question:
          "Describe a time you helped someone. You should say: who you helped, what the problem was, how you helped, and explain how you felt about it.",
        answer:
          "Last year, my neighbour asked me to help her carry some heavy furniture into her new flat. She lived alone and her son was working in another city, so she could not move the boxes by herself. I spent about two hours on a Saturday morning helping her move a table, a wardrobe and several bags. It was quite tiring, but she made me a bowl of noodle soup afterwards. I felt really good about it, because she has been kind to my family for many years and it was nice to give something back.",
        note: "Dùng quá khứ đơn nhất quán: asked, spent, was, made, felt.",
      },
      {
        question:
          "Describe a piece of technology you use every day. You should say: what it is, when you got it, what you use it for, and explain why it is important to you.",
        answer:
          "The piece of technology I use most is my smartphone. I bought it about three years ago when my old phone stopped working. Every day I use it to check messages, read the news on the way to work and take photos of things I want to remember. I also use it to call my parents, who live in a different province. It is important to me because almost all my work and my contacts are on it, so without it my day would be much harder. I try not to use it too much in the evening, though, so I can spend time with my family.",
        note: "Có mở đầu, thân bài rõ ràng, lý do quan trọng và một câu kết tự nhiên.",
      },
    ],
    mistakes: [
      {
        title: "Nói hết quá nhanh",
        detail: "Nhiều bạn chỉ nói khoảng 40 giây. Hãy thêm chi tiết, ví dụ hoặc cảm xúc cho mỗi ý.",
      },
      {
        title: "Đọc ghi chú thành câu",
        detail: "Từ khóa chỉ để nhắc ý. Hãy nhìn lên và nói như đang kể một câu chuyện.",
      },
      {
        title: "Quên dòng explain why",
        detail: "Câu cuối trên thẻ là phần quan trọng để kết thúc tròn ý và lấy điểm mạch lạc.",
      },
      {
        title: "Dùng từ quá khó",
        detail: "Một từ khó phát âm sai sẽ làm giảm điểm. Hãy dùng từ bạn nói chắc và đúng.",
      },
    ],
  },
  {
    slug: "part-3",
    partLabel: "Part 3",
    intro: [
      "Part 3 là phần thảo luận. Giám khảo hỏi những câu mở rộng về chủ đề bạn vừa nói ở Part 2. Phần này kéo dài khoảng 4–5 phút trong bài thi thật.",
      "Câu hỏi thường khó hơn Part 1: so sánh, nguyên nhân, dự đoán, ý kiến và đánh giá. Giám khảo muốn nghe bạn giải thích, đưa lý do và ví dụ.",
    ],
    format: [
      "Câu hỏi dạng ý kiến: Do you think…?",
      "Câu hỏi dạng nguyên nhân: Why do people…?",
      "Câu hỏi dạng so sánh: How has… changed in recent years?",
      "Câu hỏi dạng dự đoán: Will people… in the future?",
      "Trong bài thi thử SayThi, Part 3 có 3 câu hỏi và mỗi câu có 45 giây để trả lời.",
    ],
    timing: [
      {
        label: "Bài thi thật",
        text: "Khoảng 4–5 phút cho cả Part 3.",
      },
      {
        label: "Bài thi thử SayThi",
        text: "3 câu hỏi, 45 giây cho mỗi câu.",
      },
      {
        label: "Độ dài mỗi câu trả lời",
        text: "Khoảng 3–5 câu có ý rõ ràng là đủ. Bạn không cần nói quá dài.",
      },
    ],
    strategy: [
      {
        title: "Nêu ý chính (Point)",
        detail: "Trả lời trực tiếp câu hỏi trong câu đầu tiên.",
      },
      {
        title: "Giải thích (Explain)",
        detail: "Nói lý do vì sao bạn nghĩ vậy, bằng one reason is that… hoặc because…",
      },
      {
        title: "Đưa ví dụ (Example)",
        detail: "Một ví dụ ngắn từ đời sống hoặc trải nghiệm của bạn giúp câu trả lời thuyết phục.",
      },
      {
        title: "Mở rộng hoặc kết luận",
        detail: "So sánh với quá khứ, nhìn sang tương lai hoặc tóm lại ý chính trong một câu.",
      },
      {
        title: "Có thêm thời gian nghĩ",
        detail: "Khi chưa nghĩ ra ý, hãy nói chậm hoặc dùng câu ngắn như “That’s an interesting question…”.",
      },
    ],
    samples: [
      {
        question: "Why do many people prefer to travel in their own country?",
        answer:
          "I think the main reason is cost. Travelling abroad is expensive for many families, so a trip inside the country is easier to plan. For example, a family from Ha Noi can go to Da Nang by train for a few days without paying for a passport or a visa. Another reason is convenience, because people already know the food and the language. So for short holidays, a domestic trip is often the simplest choice.",
        note: "Có ý chính, hai lý do, ví dụ cụ thể và một câu kết.",
      },
      {
        question: "Is it better to live in a big city or a small town?",
        answer:
          "It depends on the person, I suppose. Big cities give more job opportunities and better public services, but life there is noisy and expensive. Take my cousin as an example: she works in Ho Chi Minh City and earns more than she could in her hometown, but she spends two hours every day in traffic. Small towns are quieter and cheaper, yet it can be hard to find a good job there. So I would say it is better to live in a city when you are young and maybe move to a smaller place later.",
        note: "Trả lời cân bằng hai phía, có ví dụ và kết luận rõ ràng.",
      },
      {
        question: "How has technology changed the way people communicate?",
        answer:
          "Technology has changed communication a lot, and mostly it is faster now. Instead of writing letters, people send messages on their phones and can talk to someone in another country in seconds. However, I think it has made some conversations less personal. For instance, at family dinners, many people look at their screens instead of talking to each other. So technology brings people closer across distance, but sometimes it makes us sit further apart at the same table.",
        note: "Dùng câu so sánh, câu however và một kết luận ngắn để tổng kết.",
      },
    ],
    mistakes: [
      {
        title: "Trả lời có hoặc không",
        detail: "Câu hỏi “Why…?” cần lý do, không chỉ một từ hay một câu ngắn.",
      },
      {
        title: "Lặp lại một ý",
        detail: "Nói lại cùng một ý bằng nhiều cách làm giảm điểm mạch lạc. Hãy thêm lý do mới hoặc ví dụ.",
      },
      {
        title: "Im lặng quá lâu",
        detail: "Hãy nói chậm lại hoặc dùng câu dẫn ngắn để có thêm thời gian nghĩ.",
      },
      {
        title: "Học thuộc câu trả lời mẫu",
        detail: "Giám khảo nghe ra ngay bạn đang học thuộc. Hãy dùng khung ý, rồi nói bằng ý của riêng bạn.",
      },
    ],
  },
];

export function getPartGuide(slug: QuickPartSlug): PartGuideData {
  const guide = PART_GUIDES.find((item) => item.slug === slug);
  if (!guide) {
    throw new Error(`Unknown part guide: ${slug}`);
  }
  return guide;
}
