import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "milk. — Designing gentle moments.",
  description: "やさしい体験を、デザインする。水色とミルクティーベージュの有機的な世界。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=Zen+Old+Mincho:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
