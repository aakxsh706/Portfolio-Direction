"use client";

import { useRef } from "react";
import { chapterById, SKILLS } from "@/lib/content";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/motion";

const chapter = chapterById("skills");
const ALL = SKILLS.flatMap((g) => g.tools);

/** an endless row of tool names; the list is doubled so the loop has no seam */
function Marquee({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  return (
    <div className="group flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
      <ul
        className="flex w-max shrink-0 gap-3 pr-3 group-hover:[animation-play-state:paused] motion-reduce:animate-none"
        style={{ animation: `marquee ${items.length * 2.6}s linear infinite${reverse ? " reverse" : ""}` }}
      >
        {[...items, ...items].map((t, i) => (
          <li key={i} aria-hidden={i >= items.length} className="whitespace-nowrap rounded-full border border-line bg-surface/50 px-5 py-2.5 text-[clamp(0.95rem,1.3vw,1.15rem)] text-ink">
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Skills() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const head = SplitText.create("[data-skills-line]", { type: "lines", mask: "lines", linesClass: "split-mask" });
        gsap.from(head.lines, { yPercent: 110, duration: 1.3, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: "[data-skills-head]", start: "top 78%" } });
        gsap.utils.toArray<HTMLElement>("[data-skill-group]").forEach((g, i) => {
          gsap.from(g, { y: 60, opacity: 0, duration: 1.1, delay: i * 0.08, ease: "expo.out", scrollTrigger: { trigger: "[data-skill-grid]", start: "top 85%" } });
          gsap.from(g.querySelectorAll("li"), { x: -14, opacity: 0, duration: 0.7, stagger: 0.04, delay: 0.25 + i * 0.08, ease: "power3.out", scrollTrigger: { trigger: "[data-skill-grid]", start: "top 85%" } });
        });
        return () => head.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const half = Math.ceil(ALL.length / 2);

  return (
    <section ref={root} id={chapter.id} data-chapter={chapter.index} aria-labelledby="skills-title" className="ambient relative border-t border-line bg-bg">
      <div className="pb-[14svh] pt-[16svh]">
        <header data-skills-head className="grid gap-10 px-[clamp(1rem,4vw,3rem)] lg:grid-cols-4">
          <p className="hud text-ink">
            ({chapter.number}) {chapter.title}
          </p>
          <h2 id="skills-title" className="heading text-ink lg:col-span-3">
            <span data-skills-line className="block">
              Tools I
            </span>
            <span data-skills-line className="block text-accent">
              work with
            </span>
          </h2>
        </header>

        <div className="mt-[8svh] grid gap-3" aria-label="All tools">
          <Marquee items={ALL.slice(0, half)} />
          <Marquee items={ALL.slice(half)} reverse />
        </div>

        <div data-skill-grid className="mt-[10svh] grid gap-px border-y border-line bg-line px-0 sm:grid-cols-2 lg:grid-cols-4">
          {SKILLS.map((g, i) => (
            <div key={g.title} data-skill-group className="grid content-start gap-6 bg-bg p-[clamp(1.25rem,2.5vw,2rem)]">
              <div className="flex items-baseline justify-between">
                <span className="hud text-accent-ink">{String(i + 1).padStart(2, "0")}</span>
                <span className="hud text-ink-2">{g.tools.length} tools</span>
              </div>
              <div>
                <h3 className="subheading text-ink">{g.title}</h3>
                <p className="desc mt-2">{g.note}</p>
              </div>
              <ul className="grid gap-2.5">
                {g.tools.map((t) => (
                  <li key={t} className="flex items-center gap-3 text-ink">
                    <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
