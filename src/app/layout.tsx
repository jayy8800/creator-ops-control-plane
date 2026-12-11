import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#F5F3EE",
};

export const metadata: Metadata = {
  title: "Cadence Ops | Creator Ops Ledger & QA Control Plane",
  description:
    "Pre-publish video brief QA, burner-fleet payout rollups, multi-signal bot-view holds, and self-serve creator portals for high-volume UGC and TikTok Shop agencies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#F5F3EE] text-[#18181B] antialiased selection:bg-[#3730A3]/15 selection:text-[#312E81]">
        {children}
      </body>
    </html>
  );
}
