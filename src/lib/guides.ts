import type { Metadata } from "next";

import { buildPageMetadata } from "@/lib/seo";

/** Vietnamese guide pages: metadata, ordering and helpers. */

export type GuideSlug =
  | "part-1"
  | "part-2"
  | "part-3"
  | "ielts-speaking-part-1"
  | "ielts-speaking-part-2"
  | "ielts-speaking-part-3"
  | "pronunciation-errors-vietnamese"
  | "vstep-speaking-la-gi"
  | "ielts-cue-card-topics";

export interface Guide {
  slug: GuideSlug;
  /** Short label used in lists and breadcrumbs. */
  label: string;
  /** Page heading (h1). */
  heading: string;
  /** Search title shown in the browser tab and search results. */
  metaTitle: string;
  /** Summary shown on the index card and used as the meta description. */
  description: string;
  /** ISO date of the last content update. */
  updated: string;
  readMinutes: number;
}

const GUIDES: readonly Guide[] = [
  {
    slug: "part-1",
    label: "Part 1 · bản nhanh",
    heading: "IELTS Speaking Part 1: cấu trúc, thời gian và 3 câu mẫu",
    metaTitle:
      "IELTS Speaking Part 1: cấu trúc, thời gian, câu hỏi mẫu và lỗi thường gặp",
    description:
      "Tóm tắt IELTS Speaking Part 1: cấu trúc, thời gian, cách trả lời, 3 câu hỏi mẫu kèm câu trả lời và lỗi người Việt hay mắc. Luyện nhanh 4 phút ngay trên SayThi.",
    updated: "2026-12-21",
    readMinutes: 4,
  },
  {
    slug: "part-2",
    label: "Part 2 · bản nhanh",
    heading: "IELTS Speaking Part 2: cue card, 1 phút chuẩn bị và 3 đề mẫu",
    metaTitle: "IELTS Speaking Part 2: cue card, thời gian, đề mẫu và lỗi thường gặp",
    description:
      "Tóm tắt IELTS Speaking Part 2: cấu trúc cue card, 1 phút chuẩn bị, cách nói đủ 1–2 phút, 3 đề mẫu kèm câu trả lời và lỗi người Việt hay mắc.",
    updated: "2026-12-21",
    readMinutes: 5,
  },
  {
    slug: "part-3",
    label: "Part 3 · bản nhanh",
    heading: "IELTS Speaking Part 3: cấu trúc, cách phát triển ý và 3 câu mẫu",
    metaTitle:
      "IELTS Speaking Part 3: cấu trúc, cách trả lời thảo luận, câu mẫu và lỗi thường gặp",
    description:
      "Tóm tắt IELTS Speaking Part 3: cấu trúc, thời gian, khung phát triển ý, 3 câu hỏi thảo luận mẫu kèm câu trả lời và lỗi người Việt hay mắc.",
    updated: "2026-12-21",
    readMinutes: 4,
  },
  {
    slug: "ielts-speaking-part-1",
    label: "IELTS Speaking Part 1",
    heading: "IELTS Speaking Part 1: cấu trúc và cách trả lời",
    metaTitle: "IELTS Speaking Part 1: cấu trúc và cách trả lời hiệu quả",
    description:
      "IELTS Speaking Part 1 hỏi gì, kéo dài bao lâu và cách trả lời 2–3 câu tự nhiên. Có ví dụ, lỗi thường gặp và cách luyện tập.",
    updated: "2026-12-18",
    readMinutes: 5,
  },
  {
    slug: "ielts-speaking-part-2",
    label: "IELTS Speaking Part 2",
    heading: "IELTS Speaking Part 2: cách xử lý cue card trong 1 phút chuẩn bị",
    metaTitle: "IELTS Speaking Part 2: cách xử lý cue card và bài nói mẫu",
    description:
      "Hướng dẫn IELTS Speaking Part 2: đọc cue card, ghi chú trong 1 phút, nói đủ 1–2 phút. Có bài nói mẫu kèm nhận xét và lỗi thường gặp.",
    updated: "2026-12-18",
    readMinutes: 6,
  },
  {
    slug: "ielts-speaking-part-3",
    label: "IELTS Speaking Part 3",
    heading: "IELTS Speaking Part 3: cách phát triển ý cho câu hỏi thảo luận",
    metaTitle: "IELTS Speaking Part 3: cách phát triển ý và trả lời thảo luận",
    description:
      "IELTS Speaking Part 3 hỏi dạng gì và cách phát triển ý bằng khung trả lời rõ ràng. Có câu trả lời mẫu, cụm từ hữu ích và lỗi cần tránh.",
    updated: "2026-12-18",
    readMinutes: 5,
  },
  {
    slug: "pronunciation-errors-vietnamese",
    label: "Lỗi phát âm",
    heading: "Lỗi phát âm tiếng Anh thường gặp của người Việt",
    metaTitle: "Lỗi phát âm tiếng Anh thường gặp của người Việt và cách sửa",
    description:
      "Các lỗi phát âm người Việt hay mắc như bỏ âm cuối, lẫn /θ/ và /s/, sai trọng âm. Có cách sửa cụ thể và bài luyện 10 phút mỗi ngày.",
    updated: "2026-12-18",
    readMinutes: 6,
  },
  {
    slug: "vstep-speaking-la-gi",
    label: "VSTEP Speaking",
    heading: "VSTEP Speaking là gì? Cấu trúc bài thi và cách luyện tập",
    metaTitle: "VSTEP Speaking là gì? Cấu trúc 3 phần và cách luyện tập",
    description:
      "Tìm hiểu VSTEP Speaking: bài thi nói 12 phút gồm 3 phần, thang điểm 0–10 và các mức B1, B2, C1. Có so sánh với IELTS và cách luyện tập.",
    updated: "2026-12-18",
    readMinutes: 6,
  },
  {
    slug: "ielts-cue-card-topics",
    label: "Chủ đề cue card",
    heading: "Chủ đề cue card IELTS Speaking Part 2 thường gặp và cách chuẩn bị",
    metaTitle: "Chủ đề cue card IELTS Speaking Part 2 thường gặp (có đề mẫu)",
    description:
      "Các nhóm chủ đề cue card IELTS Speaking Part 2 thường gặp kèm đề mẫu, ý tưởng linh hoạt và cách chuẩn bị trong 1 phút.",
    updated: "2026-12-18",
    readMinutes: 6,
  },
];

export const GUIDES_LIST: readonly Guide[] = GUIDES;

export function getGuide(slug: GuideSlug): Guide {
  const guide = GUIDES.find((item) => item.slug === slug);
  if (!guide) {
    throw new Error(`Unknown guide: ${slug}`);
  }
  return guide;
}

export function buildGuideMetadata(slug: GuideSlug): Metadata {
  const guide = getGuide(slug);
  return buildPageMetadata({
    title: guide.metaTitle,
    description: guide.description,
    path: `/guides/${guide.slug}`,
    locale: "vi_VN",
    type: "article",
    updated: guide.updated,
  });
}

export function formatGuideDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}
