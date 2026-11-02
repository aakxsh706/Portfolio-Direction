"use client";

import { Fragment as ReactFragment, useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { ABOUT, chapterById, LINKS } from "@/lib/content";
import { gsap, MQ, ScrollTrigger, SplitText, useGSAP } from "@/lib/motion";
import { Fragment } from "@/components/ui/Fragment";

const chapter = chapterById("about");

const FPS = 24;
const github = LINKS.find((l) => l.label === "GitHub")!;

/** "[phrase]" in the intro becomes a highlighted span */
function Intro({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\])/).map((part, i) =>
        part.startsWith("[") ? (
          <span key={i} className="mark">
            {part.slice(1, -1)}
          </span>
        ) : (
          <ReactFragment key={i}>{part}</ReactFragment>
        ),
      )}
    </>
  );
}

export function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const head = SplitText.create("[data-about-line]", { type: "lines", mask: "lines", linesClass: "split-mask" });
        gsap.from(head.lines, {
          yPercent: 110,
          duration: 1.4,
          stagger: 0.12,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-about-head]", start: "top 75%" },
        });
        // the shutter opens from black down to a letterbox, and the camera eases in
        const q = gsap.utils.selector(root);
        gsap
          .timeline({ scrollTrigger: { trigger: "[data-still]", start: "top 80%" } })
          .fromTo("[data-still-bar]", { height: "50.5%" }, { height: "11%", duration: 1.8, ease: "expo.inOut" })
          .from("[data-still-note]", { opacity: 0, y: 12, duration: 0.8, stagger: 0.08, ease: "expo.out" }, 1.2);

        // a very slow push-in across the section's scroll, and a light leak that drifts on its own
        gsap.fromTo(
          "[data-still-photo]",
          { scale: 1.16 },
          { scale: 1.02, ease: "none", scrollTrigger: { trigger: "[data-about-head]", start: "top bottom", end: "bottom top", scrub: true } },
        );
        gsap.fromTo("[data-still-leak]", { xPercent: -18, opacity: 0.55 }, { xPercent: 18, opacity: 0.9, duration: 7, ease: "sine.inOut", yoyo: true, repeat: -1 });

        // subtitles swap one at a time
        const subs = q("[data-still-sub]");
        gsap.set(subs.slice(1), { autoAlpha: 0 });
        const subtitles = gsap.timeline({ repeat: -1, delay: 2 });
        subs.forEach((sub, i) => {
          subtitles.to(sub, { autoAlpha: 0, duration: 0.25 }, "+=2.4").to(subs[(i + 1) % subs.length], { autoAlpha: 1, duration: 0.25 }, ">");
        });

        // a running timecode, only while the frame is on screen
        const still = ScrollTrigger.create({ trigger: "[data-still]", start: "top bottom", end: "bottom top" });
        const tc = q("[data-still-tc]")[0] as HTMLElement;
        const two = (n: number) => String(n).padStart(2, "0");
        const runTimecode = (time: number) => {
          if (!still.isActive) return;
          tc.textContent = `00:${two(Math.floor(time / 60) % 60)}:${two(Math.floor(time) % 60)}:${two(Math.floor(time * FPS) % FPS)}`;
        };
        gsap.ticker.add(runTimecode);

        // the introduction sharpens word by word as it is read
        const intro = SplitText.create("[data-about-intro]", { type: "words" });
        gsap.fromTo(
          intro.words,
          { opacity: 0.15, filter: "blur(6px)" },
          {
            opacity: 1,
            filter: "blur(0px)",
            stagger: 0.08,
            ease: "none",
            scrollTrigger: { trigger: "[data-about-intro]", start: "top 85%", end: "bottom 50%", scrub: true },
          },
        );

        const statement = SplitText.create("[data-about-statement] > span", { type: "lines", mask: "lines", linesClass: "split-mask" });
        gsap.from(statement.lines, {
          yPercent: 110,
          duration: 1.3,
          stagger: 0.1,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-about-statement]", start: "top 80%" },
        });

        return () => {
          head.revert();
          intro.revert();
          statement.revert();
          gsap.ticker.remove(runTimecode);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const [l1, l2, l3] = ABOUT.headline;

  return (
    <section ref={root} id={chapter.id} data-chapter={chapter.index} aria-labelledby="about-title" className="rules relative overflow-hidden bg-bg">
      {/* intro screen */}
      <div data-about-head className="relative grid min-h-svh grid-cols-1 gap-10 px-[clamp(1rem,4vw,3rem)] pb-16 pt-[clamp(6.5rem,12vw,9rem)] lg:grid-cols-[1.5fr_1fr]">
        <div className="relative">
          <div className="mb-[6svh] flex flex-wrap items-baseline gap-x-[12vw] gap-y-2">
            <p className="hud text-ink">
              ({chapter.number}) {chapter.title}
            </p>
            <p className="hud text-ink-2">{ABOUT.kicker}</p>
          </div>
          <h2 id="about-title" className="heading whitespace-nowrap text-ink">
            <span data-about-line className="block">
              {l1}
            </span>
            <span data-about-line className="block pl-[14%]">
              {l2}
            </span>
            <span data-about-line className="block pl-[6%] text-accent">
              {l3}
            </span>
          </h2>
          <Fragment id="dune" className="bottom-0 left-[62%]" />
        </div>

        <div className="relative flex items-center justify-center lg:justify-end">
          <a
            href={github.href}
            target="_blank"
            rel="noreferrer"
            data-cursor="Open"
            className="hud absolute left-1/2 top-0 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-accent px-4 py-2 text-on-accent shadow-lg shadow-accent/30 transition-transform hover:-translate-y-0.5 lg:left-auto lg:right-[12%] lg:translate-x-0"
          >
            Open my GitHub <ArrowUpRight aria-hidden size={14} />
          </a>
          {/* the portrait as a still from a film: warm grade, letterbox, subtitles and a running timecode */}
          <figure className="relative mb-8 mt-12 w-full max-w-[32rem]">
            <div data-still className="lift relative aspect-[16/11] overflow-hidden bg-black">
              <div className="absolute inset-0 isolate overflow-hidden bg-[#ffd9a3]">
                <div data-still-photo className="absolute inset-0 mix-blend-multiply will-change-transform">
                  <Image
                    src="/images/portrait.jpg"
                    alt="Portrait of Aakash A"
                    fill
                    sizes="(min-width: 1024px) 32rem, 100vw"
                    className="object-cover object-[50%_40%] brightness-[1.3] contrast-[1.08]"
                  />
                </div>
                {/* teal shadows under amber highlights, the classic film grade */}
                <div aria-hidden className="absolute inset-0 bg-[#0d2a30] mix-blend-lighten" />
                <div aria-hidden className="absolute inset-0 mix-blend-multiply [background:radial-gradient(55%_65%_at_50%_46%,#ffffff_30%,#3a3a44_100%)]" />
              </div>
              <div data-still-leak aria-hidden className="pointer-events-none absolute -inset-x-1/4 inset-y-0 opacity-70 mix-blend-screen [background:radial-gradient(35%_70%_at_12%_40%,rgb(255_140_50/0.42)_0%,transparent_70%)]" />
              <div aria-hidden className="grain-still pointer-events-none absolute inset-0" />

              <div className="pointer-events-none absolute inset-x-0 bottom-[14%] grid justify-items-center px-4 text-center">
                {ABOUT.subtitles.map((line) => (
                  <p key={line} data-still-sub className="col-start-1 row-start-1 bg-black/45 px-2 py-0.5 text-[clamp(0.85rem,1.3vw,1.05rem)] font-medium text-[#fff4c9] motion-reduce:[&:not(:first-child)]:hidden">
                    {line}
                  </p>
                ))}
              </div>

              <div data-still-bar aria-hidden className="absolute inset-x-0 top-0 flex h-[11%] items-center justify-between overflow-hidden bg-black px-3">
                <span className="hud text-[0.58rem] text-white/60">Scene 01 · Take 03</span>
                <span className="hud flex items-center gap-1.5 text-[0.58rem] text-white/60">
                  <span className="size-1.5 rounded-full bg-[#ff4d4d] motion-safe:animate-[blink_1.4s_steps(1)_infinite]" /> Rec
                </span>
              </div>
              <div data-still-bar aria-hidden className="absolute inset-x-0 bottom-0 flex h-[11%] items-end justify-between overflow-hidden bg-black px-3 pb-1.5">
                <span className="hud text-[0.58rem] text-white/60">1.85:1 · {FPS} fps</span>
                <span data-still-tc className="hud text-[0.58rem] tabular-nums text-white/60">
                  00:00:00:00
                </span>
              </div>
            </div>

            <figcaption className="mt-5 flex items-baseline justify-between gap-4">
              <span data-still-note className="subheading whitespace-nowrap text-ink">
                Aakash A
              </span>
              <span data-still-note className="hud whitespace-nowrap text-ink-2">
                Code · Design · Video
              </span>
            </figcaption>
          </figure>
          <a
            href={github.href}
            target="_blank"
            rel="noreferrer"
            className="hud absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap text-ink-2 lg:left-auto lg:right-0 lg:translate-x-0"
          >
            GitHub <span className="text-ink underline decoration-line underline-offset-4">{github.detail}</span> <ArrowUpRight aria-hidden size={13} />
          </a>
        </div>
      </div>

      {/* introduction, stats, statement */}
      <div className="relative grid gap-y-16 border-t border-line px-[clamp(1rem,4vw,3rem)] py-[14svh] lg:grid-cols-4">
        <p data-about-intro className="desc lg:col-span-3 lg:col-start-2 lg:max-w-[60ch]">
          <Intro text={ABOUT.intro} />
        </p>

        <dl className="grid gap-px border-y border-line lg:col-span-4 lg:grid-cols-4">
          {ABOUT.stats.map((s) => (
            <div key={s.label} className="grid gap-3 py-8">
              <dd className="display order-1 text-[clamp(4.5rem,9vw,8rem)] leading-[0.85] text-ink">{s.value}</dd>
              <dt className="order-2 grid gap-1">
                <span className="hud text-ink">{s.label}</span>
                <span className="hud text-ink-2">{s.sub}</span>
              </dt>
            </div>
          ))}
        </dl>

        <p data-about-statement aria-label={ABOUT.statement.join(" ")} className="heading text-ink lg:col-span-4">
          {ABOUT.statement.map((line, i) => (
            <span key={line} aria-hidden className={`block ${["", "pl-[18%]", "", "pl-[30%] text-accent"][i]}`}>
              {line}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
