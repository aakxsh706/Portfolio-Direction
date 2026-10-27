"use client";

import { useRef, useState } from "react";
import { CHAPTERS, PRINCIPLES, TIMELINE } from "@/lib/content";
import { gsap, MQ, ScrollTrigger, SplitText, useGSAP } from "@/lib/motion";
import { Plate } from "@/components/art/Plate";
import { Fragment } from "@/components/ui/Fragment";

const chapter = CHAPTERS[4];

export function Vision() {
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // which principle is being read (drives the pinned frame on desktop)
      gsap.utils.toArray<HTMLElement>("[data-step]").forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 60%",
          end: "bottom 60%",
          onToggle: (self) => self.isActive && setStep(i),
        });
      });

      mm.add(MQ.motion, () => {
        const head = SplitText.create("[data-vision-head]", { type: "lines", mask: "lines", linesClass: "split-mask" });
        gsap.from(head.lines, {
          yPercent: 110,
          stagger: 0.1,
          duration: 1.6,
          scrollTrigger: { trigger: "[data-vision-head]", start: "top 80%" },
        });

        gsap.utils.toArray<HTMLElement>("[data-step]").forEach((el) => {
          gsap.from(el.querySelectorAll("[data-step-in]"), {
            y: 50,
            opacity: 0,
            stagger: 0.1,
            duration: 1.4,
            scrollTrigger: { trigger: el, start: "top 75%" },
          });
        });

        // timeline: the line draws, milestones arrive in order
        gsap
          .timeline({ scrollTrigger: { trigger: "[data-timeline]", start: "top 75%", end: "bottom 60%", scrub: 1 } })
          .fromTo("[data-timeline-line]", { scaleX: 0, scaleY: 0 }, { scaleX: 1, scaleY: 1, ease: "none", duration: 1 }, 0)
          .from("[data-milestone]", { opacity: 0, y: 30, stagger: 0.14, duration: 0.3, ease: "power2.out" }, 0.05);

        return () => head.revert();
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  // pinned frame reveal (desktop), keyed off the active step
  useGSAP(
    () => {
      if (window.matchMedia(MQ.reduce).matches) {
        gsap.set("[data-frame-plate]", { clipPath: (i: number) => (i <= step ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)") });
        return;
      }
      gsap.utils.toArray<HTMLElement>("[data-frame-plate]").forEach((plate, i) => {
        const show = i <= step;
        gsap.to(plate, {
          clipPath: show ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
          duration: 1.3,
          ease: "expo.inOut",
          overwrite: true,
        });
        gsap.to(plate.firstElementChild, { scale: show ? 1 : 1.3, duration: 1.8, ease: "expo.out", overwrite: true });
      });
    },
    { scope: root, dependencies: [step] },
  );

  return (
    <section ref={root} id={chapter.id} data-chapter={chapter.index} aria-labelledby="vision-title" className="rules relative border-t border-line bg-bg">
      {/* chapter opening */}
      <header className="grid gap-10 px-[clamp(1rem,4vw,3rem)] pb-[12svh] pt-[18svh] lg:grid-cols-4">
        <p id="vision-title" className="hud text-ink">
          ({chapter.number}) {chapter.title}
        </p>
        <p data-vision-head className="display text-giant text-ink lg:col-span-3">
          A good model is never just trained. It is <span className="text-accent">questioned</span>, then carefully kept.
        </p>
      </header>

      {/* split screen: pinned frame + principles */}
      <div className="grid gap-0 px-[clamp(1rem,4vw,3rem)] lg:grid-cols-2 lg:gap-[5vw] lg:pl-[clamp(4.5rem,7vw,7rem)]">
        <div className="hidden lg:block">
          <div className="sticky top-0 flex h-svh items-center">
            <figure className="lift relative h-[72svh] w-full overflow-hidden rounded-2xl bg-bg-2">
              {PRINCIPLES.map((p, i) => (
                <div
                  key={p.number}
                  data-frame-plate
                  className="absolute inset-0"
                  style={{ clipPath: i === 0 ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)" }}
                >
                  <div className="h-full w-full">
                    <Plate kind={p.plate} />
                  </div>
                </div>
              ))}

              {/* rotating dial, a quiet decorative instrument */}
              <svg aria-hidden viewBox="0 0 100 100" className="absolute right-5 top-5 size-20 animate-[spin_60s_linear_infinite] motion-reduce:animate-none">
                <circle cx="50" cy="50" r="46" fill="none" strokeWidth="0.6" style={{ stroke: "var(--ink)" }} opacity={0.4} />
                {Array.from({ length: 24 }, (_, i) => (
                  <line
                    key={i}
                    x1="50"
                    y1="4"
                    x2="50"
                    y2={i % 6 === 0 ? 12 : 8}
                    strokeWidth="0.6"
                    transform={`rotate(${i * 15} 50 50)`}
                    style={{ stroke: "var(--ink)" }}
                    opacity={0.5}
                  />
                ))}
              </svg>

              <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
                <span className="display block h-[1em] overflow-hidden text-[clamp(4rem,8vw,8rem)] leading-none text-ink">
                  <span
                    className="flex flex-col transition-transform duration-1000 ease-[var(--ease-cine)]"
                    style={{ transform: `translateY(-${step}em)` }}
                  >
                    {PRINCIPLES.map((p) => (
                      <span key={p.number} className="block h-[1em]">
                        {p.number}
                      </span>
                    ))}
                  </span>
                </span>
                <span className="hud rounded-full bg-surface/80 px-3 py-2 text-ink backdrop-blur" aria-live="polite">
                  {PRINCIPLES[step].title}
                </span>
              </figcaption>
            </figure>
          </div>
        </div>

        <ol className="grid">
          {PRINCIPLES.map((p, i) => (
            <li
              key={p.number}
              data-step
              aria-current={step === i ? "step" : undefined}
              className={`flex min-h-[80svh] flex-col justify-center gap-6 border-t border-line py-16 transition-opacity duration-700 lg:min-h-svh ${
                step === i ? "opacity-100" : "lg:opacity-30"
              }`}
            >
              <div data-step-in className="lift relative aspect-[4/3] overflow-hidden rounded-2xl lg:hidden">
                <Plate kind={p.plate} />
              </div>
              <p data-step-in className="hud text-accent-ink">
                Scene {p.number}
              </p>
              <h3 data-step-in className="display text-giant text-ink">
                {p.title}
              </h3>
              <p data-step-in className="max-w-md text-lede text-ink-2">
                {p.text}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* timeline */}
      <div data-timeline className="relative px-[clamp(1rem,4vw,3rem)] pb-[18svh] lg:pl-[clamp(4.5rem,7vw,7rem)]">
        <div className="mb-14 flex items-end justify-between gap-6">
          <h3 className="display text-title text-ink">
            The road <span className="text-accent">so far</span>
          </h3>
          <p className="hud hidden text-ink-2 sm:block">2024 → 2028</p>
        </div>

        <div className="relative">
          {/* horizontal on desktop, vertical on small screens */}
          <div
            data-timeline-line
            aria-hidden
            className="absolute left-[5px] top-0 h-full w-px origin-top bg-accent lg:left-0 lg:top-[7px] lg:h-px lg:w-full lg:origin-left"
          />
          <ol className="relative grid gap-10 pl-8 lg:grid-cols-6 lg:gap-6 lg:pl-0">
            {TIMELINE.map((t, i) => (
              <li key={`${t.year}-${i}`} data-milestone className="relative grid gap-3 lg:pt-10">
                <span aria-hidden className="absolute -left-8 top-1.5 size-[11px] border border-accent bg-bg lg:left-0 lg:top-[2px]" />
                <span className="display text-5xl text-ink">{t.year}</span>
                <span className="max-w-[24ch] text-[0.95rem] leading-relaxed text-ink-2">{t.text}</span>
              </li>
            ))}
          </ol>
          <div className="relative mt-10 h-10 lg:absolute lg:-right-2 lg:-top-[13px] lg:mt-0">
            <Fragment id="ink" className="left-0 top-0" />
          </div>
        </div>
      </div>
    </section>
  );
}
