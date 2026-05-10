import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Communication Coach — Speak. Improve. Excel.",
  description:
    "A full-featured AI-powered platform to improve speaking, writing, storytelling, business communication, and language understanding. Multilingual support for Telugu, Hindi, and English.",
  keywords: "AI coach, communication, speaking, grammar, storytelling, translation, Telugu, Hindi, English",
  openGraph: {
    title: "AI Communication Coach",
    description: "Master communication with real-time AI training",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-[#0a0a0f] text-white antialiased">
        {children}
      </body>
    </html>
  );
}
