import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "中文實用文模擬考場 · AI 智能批改",
  description: "香港大專級中文實用文考試模擬訓練與 AI 智能批改系統",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant-HK">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
