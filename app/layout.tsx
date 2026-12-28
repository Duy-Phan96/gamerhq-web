import "./globals.css";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { THEME_COLORS } from "../lib/theme";

// The fallback with the right width is in components/site.css.
const brandFont = localFont({ src: "./fonts/HankenGrotesk-Variable.woff2", weight: "100 900", variable: "--font-brand", adjustFontFallback: false });

export const metadata = {
  metadataBase: new URL("https://gamerhq.app"),
  title: { default: "GamerHQ", template: "%s · GamerHQ" },
  description:
    "GamerHQ is a gaming community on Discord. Find people for your games, join events, talk in voice and rank up from Bronze to Legend.",
  openGraph: { siteName: "GamerHQ", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport = {
  themeColor: THEME_COLORS.dark,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={brandFont.variable}>
      <body>{children}</body>
    </html>
  );
}
