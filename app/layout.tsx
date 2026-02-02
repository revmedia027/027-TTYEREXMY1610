import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "2026 新年偏财运测算 | YE55",
  description: "测一测你今年的偏财运，看看新年运势如何！仅供娱乐参考。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
