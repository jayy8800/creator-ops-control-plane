import type { Metadata, Viewport } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
};

export const metadata: Metadata = {
  title: "Cadence Ops | Creator Ops Ledger & QA Control Plane",
  description:
    "Pre-publish video brief QA, bot-view fraud holds, W-9 tax gates, and self-serve creator payout portals for high-volume UGC and TikTok Shop agencies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#FFFFFF] text-[#111110] antialiased selection:bg-[#0055FF]/15 selection:text-[#0055FF]">
        {children}
      </body>
    </html>
  );
}
