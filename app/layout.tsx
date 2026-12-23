import "@fontsource-variable/figtree";
import "@fontsource-variable/montserrat";
import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  metadataBase: new URL("https://gamerhq.app"),
  title: { default: "GamerHQ", template: "%s · GamerHQ" },
  description:
    "GamerHQ is a gaming community on Discord. Find people for your games, join events, talk in voice and rank up from Bronze to Legend.",
  openGraph: { siteName: "GamerHQ", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#030b24", colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
