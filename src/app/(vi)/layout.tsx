import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "../globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { SkipLink } from "@/components/SkipLink";
import { VisitTracker } from "@/components/VisitTracker";
import { LanguageProvider } from "@/lib/i18n/provider";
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
};

export const viewport: Viewport = {
  themeColor: "#f5f1e8",
};

// The HTML is static and cached. The browser picks its saved language, or
// Vietnamese first and then English for other browsers, after hydration.
const INITIAL_LANG = "vi";

export default function VietnameseRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang={INITIAL_LANG} data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink">
        <VisitTracker />
        <AuthProvider>
          <LanguageProvider initialLang={INITIAL_LANG}>
            <SkipLink />
            {children}
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
