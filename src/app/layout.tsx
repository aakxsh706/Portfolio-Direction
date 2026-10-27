import type { Metadata, Viewport } from "next";
import { Anton, Inter, JetBrains_Mono, VT323 } from "next/font/google";
import "./globals.css";

const display = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
});

const sans = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const mono = JetBrains_Mono({
  variable: "--font-jet",
  subsets: ["latin"],
  weight: ["400", "500"],
});

/** CRT screen type, drawn onto the monitor's canvas in the opening story */
const pixel = VT323({
  variable: "--font-vt",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Aakash A — Portfolio",
  description:
    "Aakash A, a pre-final year B.Tech student in Artificial Intelligence & Data Science. A short film about learning machines, then the work: projects, approach and contact.",
};

export const viewport: Viewport = {
  themeColor: "#05070d",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable} ${pixel.variable} antialiased`}
    >
      <head>
        <noscript>
          <style>{`[data-loader]{display:none}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
