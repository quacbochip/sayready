import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "../globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { LanguageProvider } from "@/lib/i18n/provider";
import { getInitialLang } from "@/lib/i18n/server";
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

// Reads the language cookie and Accept-Language header, so this route blocks.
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
        <AuthProvider>
          <LanguageProvider initialLang={initialLang}>
            {children}
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
