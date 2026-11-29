import type { Metadata } from "next";
import Link from "next/link";
import { ConsentControls } from "@/components/ui/ConsentBanner";
import { PROFILE } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What this site collects, why, and the choices you have.",
  alternates: { canonical: "/privacy/" },
};

const SECTIONS = [
  {
    title: "What you send me",
    body: "If you use the enquiry form, I receive the details you enter: your name, email, business, service, project description, budget and timeline. I use them only to reply about your enquiry. They are delivered through a third-party form service, or through your own email app if that service isn't in use.",
  },
  {
    title: "If you enquire on WhatsApp",
    body: "If the form opens WhatsApp, your details appear in a message for you to review. Nothing is sent until you press send, and WhatsApp's own policies then apply.",
  },
  {
    title: "Counting visits",
    body: "This site may use GoatCounter to count visits, the pages viewed, the country and the device type. It uses no cookies and doesn't keep your IP address or identify you personally, so I can't tell who a visitor is.",
  },
  {
    title: "Which campaign you came from",
    body: "If you arrive through a link with campaign tags (UTM parameters), your browser keeps those tags for your visit. They are added to your enquiry if you send one, so I can tell which campaign worked. They aren't sent to me otherwise.",
  },
  {
    title: "Meta Pixel",
    body: "With your permission, this site uses the Meta Pixel to measure whether my Facebook and Instagram ads work. It sets cookies and tells Meta about pages you view and actions such as sending an enquiry or tapping a contact link, which Meta can connect to your account and use under its own policies. What you type in the form is not sent to Meta. If you decline, the Pixel doesn't load.",
  },
  {
    title: "YouTube",
    body: "Video thumbnails are stored on this site. YouTube's player only loads after you press play, or when you follow a link to YouTube, and at that point Google receives your IP address and YouTube's policies apply.",
  },
  {
    title: "On your own device",
    body: "Your browser remembers your cookie choice, your sound setting, the hidden bits you've found and whether you've seen the intro. None of this is sent anywhere.",
  },
  {
    title: "Your rights",
    body: `To see, correct or delete anything you've sent me, or to ask a question about this policy, email ${PROFILE.email}.`,
  },
];

export default function PrivacyPage() {
  return (
    <main className="ambient relative min-h-svh bg-bg px-[clamp(1rem,4vw,3rem)] py-16 text-ink">
      <div className="mx-auto grid max-w-3xl gap-10">
        <Link href="/" prefetch={false} className="hud w-fit text-ink-2 underline underline-offset-4">
          Back to the portfolio
        </Link>
        <header className="grid gap-3">
          <h1 className="subheading">Privacy policy</h1>
          <p className="hud text-ink-2">{PROFILE.name} · Last updated 4 November 2026</p>
        </header>
        {SECTIONS.map((s) => (
          <section key={s.title} className="grid gap-2">
            <h2 className="text-lg font-semibold">{s.title}</h2>
            <p className="desc">{s.body}</p>
          </section>
        ))}
        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">Your cookie choice</h2>
          <ConsentControls />
        </section>
      </div>
    </main>
  );
}
