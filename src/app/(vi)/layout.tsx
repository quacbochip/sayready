import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "../globals.css";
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

export default function VietnameseRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="vi" data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
