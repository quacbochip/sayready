import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "../fonts.css";
import "../globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { SkipLink } from "@/components/SkipLink";
import { VisitTracker } from "@/components/VisitTracker";
import { LanguageProvider } from "@/lib/i18n/provider";
import { getInitialLang } from "@/lib/i18n/server";
import { DEFAULT_VI_SOCIAL_METADATA } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "SayThi — Hướng dẫn luyện thi IELTS Speaking",
    template: "%s | SayThi",
  },
  description:
    "Hướng dẫn tiếng Việt cho IELTS Speaking: cấu trúc từng phần, cách trả lời, lỗi phát âm và chủ đề luyện tập.",
  applicationName: "SayThi",
  ...DEFAULT_VI_SOCIAL_METADATA,
};

export const viewport: Viewport = {
  themeColor: "#f5f1e8",
};

// The layout reads the language cookie on the server, so it blocks
// prerendering on purpose to avoid a language flicker after hydration.
export const instant = false;

export default async function VietnameseRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const initialLang = await getInitialLang("vi");
  return (
    <html lang={initialLang} data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink">
        <VisitTracker />
        <AuthProvider>
          <LanguageProvider initialLang={initialLang}>
            <SkipLink />
            {children}
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
