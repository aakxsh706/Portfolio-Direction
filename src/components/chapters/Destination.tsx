"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, ArrowUpRight, RotateCcw } from "lucide-react";
import { chapterById, CREDITS, FRAGMENTS, LINKS, NEEDS, PROFILE } from "@/lib/content";
import { useJourney } from "@/lib/journey";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/motion";
import { SoundToggle } from "@/components/ui/SoundToggle";
import { scrollToTarget, useLenis } from "@/components/chrome/SmoothScroll";

const chapter = chapterById("contact");

// minute-resolution local clock
function subscribeMinute(cb: () => void) {
  const id = window.setInterval(cb, 15_000);
  return () => window.clearInterval(id);
}
function useCityTime(timeZone: string) {
  return useSyncExternalStore(
    subscribeMinute,
    () => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }).format(new Date()),
    () => "--:--",
  );
}

export function Destination() {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const allFound = useJourney((s) => s.fragments.length === FRAGMENTS.length);
  const time = useCityTime(PROFILE.timeZone);
  const [brief, setBrief] = useState({ name: "", reply: "", task: "" });
  const [needs, setNeeds] = useState<string[]>([]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const title = SplitText.create("[data-contact-line]", { type: "lines", mask: "lines", linesClass: "split-mask" });
        gsap.from(title.lines, {
          yPercent: 110,
          duration: 1.4,
          stagger: 0.12,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-contact-title]", start: "top 78%" },
        });
        gsap.from("[data-contact-row]", {
          y: 40,
          opacity: 0,
          duration: 1.1,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-contact-rows]", start: "top 80%" },
        });
        gsap.fromTo("[data-footer-mark]", { yPercent: 40 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: "[data-footer]", start: "top bottom", end: "bottom bottom", scrub: true } });
        return () => title.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = allFound ? "The last hidden bit" : `Brief from ${brief.name || "your portfolio"}`;
    const body = [`Name: ${brief.name}`, `Reply to: ${brief.reply}`, `Looking for: ${needs.join(", ") || "—"}`, "", brief.task, allFound ? `\n(I found all ${FRAGMENTS.length} hidden bits.)` : ""].join("\n");
    window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const field =
    "w-full border-b border-white/35 bg-transparent py-3 text-lg text-white placeholder:text-white/50 focus:border-white focus:outline-none";

  return (
    <section ref={root} id={chapter.id} data-chapter={chapter.index} aria-labelledby="contact-title" className="rules relative border-t border-line bg-bg">
      <div className="px-[clamp(1rem,4vw,3rem)] pb-[10svh] pt-[16svh]">
        <div className="mb-[6svh] flex flex-wrap items-baseline gap-x-[12vw] gap-y-2">
          <p className="hud text-ink">
            ({chapter.number}) {chapter.title}
          </p>
          <p className="hud flex items-center gap-2 text-ink-2">
            <span className="size-1.5 rounded-full bg-accent motion-safe:animate-[blink_1.6s_steps(1)_infinite]" /> Open to freelance work & internships
          </p>
        </div>

        <h2 id="contact-title" data-contact-title className="heading text-ink">
          <span data-contact-line className="block">
            Let&rsquo;s build
          </span>
          <span data-contact-line className="block pl-[24%] text-accent">
            something?
          </span>
        </h2>

        <ol data-contact-rows className="mt-[10svh] border-t border-line">
          {LINKS.map((l, i) => (
            <li key={l.label} data-contact-row className="border-b border-line">
              <a
                href={l.href}
                target={l.href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                data-cursor="Open"
                className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-5 transition-colors hover:text-accent lg:grid-cols-4"
              >
                <span className="hud text-ink-2">{String(i + 1).padStart(2, "0")}</span>
                <span className="subheading text-ink transition-colors group-hover:text-accent">{l.label}</span>
                <span className="desc hidden lg:block">{l.detail}</span>
                <span className="flex justify-end">
                  <span className="grid size-11 place-items-center rounded-full border border-line transition-all duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent">
                    <ArrowUpRight aria-hidden size={18} strokeWidth={1.5} className="transition-transform duration-500 group-hover:rotate-45" />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ol>
        <p className="hud mt-6 text-ink-2">I reply within a day · {PROFILE.location} {time}</p>

        {/* the brief: composes an email, nothing is sent from the page */}
        <form
          onSubmit={send}
          className="mt-[12svh] grid gap-8 overflow-hidden rounded-3xl border border-line bg-[radial-gradient(70%_90%_at_100%_0%,rgb(205_152_69/0.24)_0%,transparent_70%),radial-gradient(60%_80%_at_0%_100%,rgb(244_192_77/0.08)_0%,transparent_70%),var(--surface)] p-[clamp(1.5rem,4vw,3.5rem)] text-white lg:grid-cols-2"
        >
          <div className="grid content-start gap-4">
            <p className="hud text-white/80">The brief</p>
            <p className="subheading">What&rsquo;s the problem?</p>
            <p className="desc max-w-sm">A website, a brand, a video edit, an AI idea or an internship. Tell me in a few lines.</p>
            {allFound && (
              <p role="note" className="hud mt-2 flex items-center gap-2 text-white">
                <span aria-hidden className="size-2 bg-white" /> You found all {FRAGMENTS.length} hidden bits. It&rsquo;ll say so in the email.
              </p>
            )}
          </div>
          <div className="grid gap-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="grid gap-1">
                <span className="hud text-white/80">Name *</span>
                <input required className={field} value={brief.name} onChange={(e) => setBrief({ ...brief, name: e.target.value })} placeholder="Your name" />
              </label>
              <label className="grid gap-1">
                <span className="hud text-white/80">Email or handle *</span>
                <input required className={field} value={brief.reply} onChange={(e) => setBrief({ ...brief, reply: e.target.value })} placeholder="Where I reply" />
              </label>
            </div>
            <div role="group" aria-label="What do you need?" className="grid gap-3">
              <span className="hud text-white/80">What do you need?</span>
              <div className="flex flex-wrap gap-2">
                {NEEDS.map((n) => {
                  const on = needs.includes(n);
                  return (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setNeeds(on ? needs.filter((x) => x !== n) : [...needs, n])}
                      className={`hud rounded-full border px-3 py-2 transition-colors duration-300 ${on ? "border-accent bg-accent text-on-accent" : "border-white/25 text-white/75 hover:border-white/60"}`}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>
            <label className="grid gap-1">
              <span className="hud text-white/80">The task</span>
              <textarea rows={3} className={`${field} resize-none`} value={brief.task} onChange={(e) => setBrief({ ...brief, task: e.target.value })} placeholder="What you need, and by when" />
            </label>
            <button type="submit" data-cursor="Send" className="hud flex w-fit items-center gap-3 rounded-full bg-accent px-6 py-4 text-on-accent transition-transform hover:-translate-y-0.5">
              Send the brief <ArrowRight aria-hidden size={15} />
            </button>
          </div>
        </form>
      </div>

      <footer data-footer className="relative overflow-hidden border-t border-line">
        <div className="grid gap-10 px-[clamp(1rem,4vw,3rem)] pb-6 pt-12 md:grid-cols-4">
          <p className="hud text-ink-2">© 2026 {PROFILE.name}</p>
          <button
            type="button"
            data-cursor="Replay"
            onClick={() => scrollToTarget(lenis, 0, 3)}
            className="hud flex w-fit items-center gap-2 text-ink underline decoration-line underline-offset-4 transition-colors hover:text-accent"
          >
            Watch the story again <RotateCcw aria-hidden size={13} />
          </button>
          <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
            {CREDITS.map(([role, who]) => (
              <div key={role} className="contents">
                <dt className="hud text-ink-2">{role}</dt>
                <dd className="hud text-ink">{who}</dd>
              </div>
            ))}
          </dl>
          <div className="flex items-start justify-start gap-3 md:justify-end">
            <SoundToggle />
          </div>
        </div>
        <div aria-hidden className="overflow-hidden px-[clamp(0.5rem,1.5vw,1.5rem)]">
          <p data-footer-mark className="display select-none whitespace-nowrap text-center text-[19.5vw] leading-[0.8] text-ink">
            Aakash<span className="text-accent">_</span>A
          </p>
        </div>
      </footer>
    </section>
  );
}
