import type { Metadata, Viewport } from "next";
import { Anton, Inter, JetBrains_Mono, VT323 } from "next/font/google";
import { Tracking } from "@/components/chrome/Tracking";
import { ConsentBanner } from "@/components/ui/ConsentBanner";
import { META_DOMAIN_VERIFICATION, SITE_URL } from "@/lib/site";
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

const description = "Aakash A is a freelance website designer, web developer and video editor in India, helping small businesses, startups and personal brands look their best online.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Aakash A | Freelance Website Designer, Web Developer & Video Editor", template: "%s | Aakash A" },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Aakash A",
    title: "Aakash A | Freelance Website Designer, Web Developer & Video Editor",
    description,
    url: "/",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Aakash A: websites, design and video" }],
  },
  twitter: { card: "summary_large_image" },
  ...(META_DOMAIN_VERIFICATION ? { other: { "facebook-domain-verification": META_DOMAIN_VERIFICATION } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#0b0d10",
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
      <body>
        {/* before the page, so PageView is sent ahead of anything the page reports */}
        <Tracking />
        {children}
        <ConsentBanner />
      </body>
    </html>
  );
}
