"use client";

import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { chapterById, HACKATHONS, PROJECTS, type PlateKind } from "@/lib/content";
import { scrollToTarget, useLenis } from "@/components/chrome/SmoothScroll";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/motion";
import { Plate } from "@/components/art/Plate";
import { Fragment } from "@/components/ui/Fragment";
import { CaseStudy } from "./CaseStudy";

const chapter = chapterById("projects");

/** plates scattered through depth around the work title; depth staggers when each flies past */
const FLOATS: { kind: PlateKind; x: number; y: number; r: number; depth: number }[] = [
  { kind: "network", x: 8, y: 12, r: -8, depth: 0 },
  { kind: "scatter", x: 74, y: 8, r: 6, depth: 1 },
  { kind: "vision", x: 82, y: 58, r: -5, depth: 2 },
  { kind: "browser", x: 4, y: 62, r: 7, depth: 3 },
  { kind: "chip", x: 40, y: 78, r: -3, depth: 4 },
  { kind: "loss", x: 58, y: 18, r: 4, depth: 5 },
  { kind: "histogram", x: 22, y: 36, r: -6, depth: 6 },
  { kind: "layers", x: 66, y: 40, r: 8, depth: 7 },
];

export function Experience() {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const [active, setActive] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [origin, setOrigin] = useState<HTMLElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Intro: project plates scattered in depth fly past the title
      mm.add(MQ.motion, () => {
        const stream = gsap.timeline({ scrollTrigger: { trigger: "[data-work-intro]", start: "top bottom", end: "bottom top", scrub: true } });
        gsap.utils.toArray<HTMLElement>("[data-float]").forEach((el) => {
          const at = Number(el.dataset.float) * 0.14;
          stream
            .fromTo(el, { z: -1800 }, { z: 650, duration: 1, ease: "none" }, at)
            .fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: "none" }, at);
        });
        gsap.fromTo(
          "[data-work-intro-title]",
          { scale: 0.86, opacity: 0.2 },
          { scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: "[data-work-intro]", start: "top bottom", end: "center center", scrub: true } },
        );
      });

      // Desktop: vertical scroll drives the horizontal track
      mm.add(`${MQ.desktop} and ${MQ.motion}`, () => {
        const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
        const distance = () => track.scrollWidth - window.innerWidth;

        const scroller = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: "[data-work-stage]",
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });


        gsap.utils.toArray<HTMLElement>("[data-card]").forEach((card, i) => {
          const frame = card.querySelector("[data-card-frame]");
          const art = card.querySelector("[data-card-art]");
          const words = card.querySelectorAll("[data-card-title] > span > span");

          // clip-path reveal as the card slides in
          gsap
            .timeline({
              scrollTrigger: { trigger: card, containerAnimation: scroller, start: "left 95%", end: "left 35%", scrub: true },
            })
            .fromTo(frame, { clipPath: "inset(12% 0% 12% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out" }, 0)
            .fromTo(words, { yPercent: 110 }, { yPercent: 0, stagger: 0.08, ease: "power3.out" }, 0.2);

          // reframing: the image drifts inside its frame as the camera pans
          gsap.fromTo(
            art,
            { xPercent: -8, scale: 1.25 },
            {
              xPercent: 8,
              scale: 1.08,
              ease: "none",
              scrollTrigger: { trigger: card, containerAnimation: scroller, start: "left right", end: "right left", scrub: true },
            },
          );

          ScrollTrigger.create({
            trigger: card,
            containerAnimation: scroller,
            start: "left 55%",
            end: "right 55%",
            onToggle: (self) => self.isActive && setActive(i),
          });
        });

        gsap.to("[data-work-progress]", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: "[data-work-stage]", start: "top top", end: () => `+=${distance()}`, scrub: true },
        });

      });

      // Hover: tilt + displacement ripple (fine pointers only)
      mm.add(`${MQ.fine} and ${MQ.motion}`, () => {
        const cleanups = gsap.utils.toArray<HTMLElement>("[data-card]").map((card) => {
          const tilt = card.querySelector<HTMLElement>("[data-card-tilt]")!;
          const target = card.querySelector<SVGGElement>("[data-distort-target]");
          const disp = card.querySelector<SVGFEDisplacementMapElement>("[data-distort]");
          const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.9, ease: "power3.out" });
          const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.9, ease: "power3.out" });

          const enter = () => {
            if (target && disp) {
              target.setAttribute("filter", target.dataset.distortTarget!);
              gsap.fromTo(
                disp,
                { attr: { scale: 0 } },
                {
                  attr: { scale: 46 },
                  duration: 0.5,
                  ease: "power2.out",
                  yoyo: true,
                  repeat: 1,
                  onComplete: () => target.removeAttribute("filter"),
                },
              );
            }
          };
          const move = (e: PointerEvent) => {
            const r = tilt.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 8);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 6);
          };
          const leave = () => {
            rx(0);
            ry(0);
          };
          card.addEventListener("pointerenter", enter);
          card.addEventListener("pointermove", move);
          card.addEventListener("pointerleave", leave);
          return () => {
            card.removeEventListener("pointerenter", enter);
            card.removeEventListener("pointermove", move);
            card.removeEventListener("pointerleave", leave);
          };
        });
        return () => cleanups.forEach((c) => c());
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id={chapter.id} data-chapter={chapter.index} aria-labelledby="work-title" className="relative bg-stage text-white">
      {/* intro: the title, with project plates floating through depth around it */}
      <div data-work-intro className="relative h-[200svh] overflow-x-clip">
        <div className="sticky top-0 grid h-svh w-full place-items-center overflow-hidden [perspective:900px]">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,color-mix(in_srgb,var(--accent)_30%,transparent)_0%,transparent_70%)]" />
          <div aria-hidden className="absolute inset-0 [transform-style:preserve-3d]">
            {FLOATS.map((f, i) => (
              <div
                key={i}
                data-float={f.depth}
                className="absolute w-[clamp(7rem,13vw,12rem)] overflow-hidden rounded-lg border border-white/10 shadow-2xl shadow-black/50 will-change-transform"
                style={{ left: `${f.x}%`, top: `${f.y}%`, transform: `rotate(${f.r}deg)` }}
              >
                <div className="aspect-[4/5]">
                  <Plate kind={f.kind} />
                </div>
              </div>
            ))}
          </div>
          <div data-work-intro-title className="relative grid justify-items-center gap-5 px-6 text-center">
            <p className="hud text-white/70">
              ({chapter.number}) {chapter.title}
            </p>
            <h2 id="work-title" className="heading">
              Hackathons
              <br />
              <span className="text-accent-2">&amp; projects</span>
            </h2>
            <p className="hud text-white/70">( built under pressure · shipped with care )</p>
            <button
              type="button"
              onClick={() => scrollToTarget(lenis, "[data-work-stage]", 1.6)}
              className="hud mt-3 flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-on-accent transition-transform hover:-translate-y-0.5"
            >
              View all <ArrowRight aria-hidden size={14} />
            </button>
          </div>
        </div>
      </div>

      <div data-work-stage className="relative flex min-h-svh flex-col justify-center overflow-hidden py-24 lg:motion-safe:h-svh lg:motion-safe:py-0">
        <div
          data-track
          className="relative flex snap-x snap-mandatory items-center gap-[4vw] overflow-x-auto px-[clamp(1rem,4vw,3rem)] pb-6 [scrollbar-width:none] lg:motion-safe:w-max lg:motion-safe:snap-none lg:motion-safe:overflow-visible lg:motion-safe:pb-0 lg:motion-safe:pr-[12vw]"
        >
          {/* intro panel */}
          <header className="flex w-[82vw] shrink-0 snap-start flex-col gap-8 sm:w-[60vw] lg:w-[30vw]">
            <p className="hud text-white/60">
              {HACKATHONS.total} hackathons · {HACKATHONS.wins} wins · {HACKATHONS.finals} finals
            </p>
            <p className="heading">
              Weekends,
              <br />
              <span className="text-accent-2">well spent</span>
            </p>
            <p className="desc max-w-sm">
              Hackathon builds against the clock and projects I kept polishing after. Open one to see the problem, what I built, and
              what I learned.
            </p>
            <p className="hud flex items-center gap-3 text-white/60 lg:motion-safe:hidden" aria-hidden>
              Swipe to explore <span className="block h-px w-16 bg-white/40" /> →
            </p>
            <p className="hud hidden items-center gap-3 text-white/60 lg:motion-safe:flex" aria-hidden>
              Keep scrolling <span className="block h-px w-16 bg-white/40" /> →
            </p>
          </header>

          {PROJECTS.map((p, i) => (
            <article
              key={p.slug}
              data-card
              className="group relative w-[82vw] shrink-0 snap-center [perspective:1400px] sm:w-[64vw] lg:w-[min(60vw,104svh)]"
            >
              <div data-card-tilt className="relative will-change-transform [transform-style:preserve-3d]">
                <div
                  data-card-frame
                  className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-stage-2 shadow-2xl shadow-black/40 sm:aspect-[16/11] lg:aspect-auto lg:h-[60svh]"
                >
                  <div data-card-art className="absolute inset-0">
                    <div className="h-full w-full transition-transform duration-[1.4s] ease-[var(--ease-soft)] group-hover:scale-[1.06]">
                      <Plate kind={p.plate} distort />
                    </div>
                  </div>
                  <span aria-hidden className="hud absolute left-4 top-4 rounded-full bg-stage/80 px-3 py-1.5 text-white backdrop-blur-sm">
                    {p.kind} · {p.type}
                  </span>
                  {p.result && (
                    <span className="hud absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-[#f2c14e] px-3 py-1.5 text-[#1a1404]">
                      <span aria-hidden>★</span> {p.result}
                    </span>
                  )}
                </div>

                <div className="relative mt-5 flex flex-col gap-2 px-1 [transform:translateZ(40px)] sm:flex-row sm:items-end sm:justify-between">
                  <h3 data-card-title className="subheading">
                    {p.title.split(" ").map((w, wi) => (
                      <span key={wi} className="inline-block overflow-hidden pb-[0.06em] align-bottom">
                        <span className="inline-block">{w}&nbsp;</span>
                      </span>
                    ))}
                  </h3>
                  <p className="hud shrink-0 pb-2 text-white/60">
                    {p.stack} · {p.year}
                  </p>
                </div>
                <p className="desc mt-1 max-w-md px-1">{p.summary}</p>
              </div>

              <button
                type="button"
                data-cursor="Open"
                aria-label={`Open the case study for ${p.title}`}
                onClick={(e) => {
                  setOrigin(e.currentTarget.closest("[data-card]")?.querySelector("[data-card-frame]") as HTMLElement);
                  setOpenIndex(i);
                }}
                className="absolute inset-0 z-10"
              >
                <span className="hud absolute right-3 top-3 flex items-center gap-2 rounded-full bg-white px-3 py-2 text-stage opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-within:opacity-100">
                  Open project <ArrowUpRight aria-hidden size={14} />
                </span>
              </button>
            </article>
          ))}

          {/* end panel */}
          <div className="relative flex w-[70vw] shrink-0 snap-center flex-col items-start gap-6 sm:w-[40vw] lg:w-[24vw]">
            <p className="subheading text-white/80">That&rsquo;s the code. Next, the client work.</p>
            <p className="hud text-white/60">Next — Web freelancing</p>
            <div className="relative h-16 w-16">
              <Fragment id="plate" className="left-0 top-0 text-white" />
            </div>
          </div>
        </div>

        {/* counter + progress */}
        <div
          aria-hidden
          className="absolute bottom-[clamp(1rem,2.4vw,1.75rem)] right-[clamp(1rem,4vw,3rem)] hidden items-end gap-6 lg:motion-safe:flex"
        >
          <div className="display flex items-end text-6xl leading-none">
            <span className="text-white/40">0</span>
            <span className="relative block h-[1em] overflow-hidden">
              <span
                className="flex flex-col transition-transform duration-700 ease-[var(--ease-cine)]"
                style={{ transform: `translateY(-${active}em)` }}
              >
                {PROJECTS.map((p) => (
                  <span key={p.slug} className="block h-[1em]">
                    {p.number.slice(1)}
                  </span>
                ))}
              </span>
            </span>
          </div>
          <div className="mb-2 w-40">
            <p className="hud mb-2 truncate text-white/60">{PROJECTS[active].title}</p>
            <div className="h-px bg-white/20">
              <div data-work-progress className="h-full origin-left scale-x-0 bg-white" />
            </div>
          </div>
        </div>
      </div>

      <CaseStudy index={openIndex} origin={origin} onChange={setOpenIndex} onClose={() => setOpenIndex(null)} />
    </section>
  );
}
