import { faqRows } from "@/lib/faq";
import { GUIDES_LIST, type Guide } from "@/lib/guides";
import { SITE_URL } from "@/lib/site";

/** JSON-LD structured data for the Vietnamese guide pages. */

type JsonLdObject = Record<string, unknown>;

const ORGANIZATION: JsonLdObject = {
  "@type": "Organization",
  name: "SayThi",
  url: SITE_URL,
  logo: `${SITE_URL}/icon.svg`,
};

const WEBSITE: JsonLdObject = {
  "@type": "WebSite",
  name: "SayThi",
  url: SITE_URL,
  inLanguage: "vi",
};

function breadcrumbList(items: { name: string; path: string }[]): JsonLdObject {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

/** Article and breadcrumb data for one guide page. */
export function buildGuideJsonLd(guide: Guide): JsonLdObject {
  const url = `${SITE_URL}/guides/${guide.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: guide.heading,
        description: guide.description,
        inLanguage: "vi",
        datePublished: guide.updated,
        dateModified: guide.updated,
        mainEntityOfPage: url,
        url,
        author: ORGANIZATION,
        publisher: ORGANIZATION,
        isPartOf: { ...WEBSITE, "@id": `${SITE_URL}/#website` },
      },
      breadcrumbList([
        { name: "Trang chủ", path: "/" },
        { name: "Hướng dẫn", path: "/guides" },
        { name: guide.label, path: `/guides/${guide.slug}` },
      ]),
    ],
  };
}

/** Collection page, item list and breadcrumb data for the guides index. */
export function buildGuidesIndexJsonLd(): JsonLdObject {
  const url = `${SITE_URL}/guides`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#collection`,
        name: "Hướng dẫn luyện thi IELTS Speaking",
        description:
          "Hướng dẫn tiếng Việt cho IELTS Speaking Part 1, 2, 3: cấu trúc, cách trả lời, lỗi phát âm của người Việt, chủ đề cue card và bài thi VSTEP.",
        inLanguage: "vi",
        url,
        isPartOf: { ...WEBSITE, "@id": `${SITE_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: GUIDES_LIST.map((guide, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${SITE_URL}/guides/${guide.slug}`,
            name: guide.heading,
          })),
        },
      },
      breadcrumbList([
        { name: "Trang chủ", path: "/" },
        { name: "Hướng dẫn", path: "/guides" },
      ]),
    ],
  };
}

/** Website and FAQPage data for the home page. The answers match the visible FAQ. */
export function buildHomeJsonLd(): JsonLdObject {
  const url = `${SITE_URL}/`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "SayThi",
        url,
        inLanguage: "vi",
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        url,
        inLanguage: "vi",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: faqRows("vi").map((row) => ({
          "@type": "Question",
          name: row.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: row.answer,
          },
        })),
      },
    ],
  };
}

/** Turn a JSON-LD object into safe text for a script tag. */
export function serializeJsonLd(data: JsonLdObject): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
