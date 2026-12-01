"use client";

import Image from "next/image";
import { useRef, useState, type MouseEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { chapterById, HACKATHONS, PROJECTS, type PlateKind } from "@/lib/content";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/motion";
import { Plate } from "@/components/art/Plate";
import { DepthIntro, type DepthFloat } from "@/components/ui/DepthIntro";
import { CoverSlides } from "@/components/ui/CoverSlides";
import { Fragment } from "@/components/ui/Fragment";
import { GoldTrophy } from "@/components/ui/GoldTrophy";
import { CaseStudy } from "./CaseStudy";

const chapter = chapterById("projects");

/** project plates scattered through depth around the work title */
const KINDS: PlateKind[] = ["network", "scatter", "vision", "browser", "chip", "loss", "histogram", "layers"];
const FLOATS: DepthFloat[] = KINDS.map((kind) => ({
  key: kind,
  node: (
    <div className="aspect-[4/5]">
      <Plate kind={kind} />
    </div>
  ),
}));

export function Experience() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [origin, setOrigin] = useState<HTMLElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Vertical scroll drives the horizontal track, on phones too. The stage stays put with CSS
      // sticky inside a runway as tall as the track is wide, rather than a JS pin: a pin is
      // corrected a frame behind the phone's own scrolling, which made the section judder.
      mm.add(MQ.motion, () => {
        const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
        const stage = root.current!.querySelector<HTMLElement>("[data-work-stage]")!;
        const runway = root.current!.querySelector<HTMLElement>("[data-work-runway]")!;
        const distance = () => track.scrollWidth - window.innerWidth;
        const size = () => (runway.style.height = `${stage.offsetHeight + distance()}px`);
        size();
        ScrollTrigger.addEventListener("refreshInit", size);

        const scroller = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: runway,
            start: "top top",
            end: "bottom bottom",
            // a short catch-up keeps it silky without the cards trailing far behind the finger
            scrub: 0.5,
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
            // y is pinned because the first card starts past this point, and GSAP would otherwise read the offset back as pixels
            .fromTo(words, { yPercent: 110, y: 0 }, { yPercent: 0, y: 0, stagger: 0.08, ease: "power3.out" }, 0.2);

          // reframing: the image drifts inside its frame as the camera pans
          if (art) gsap.fromTo(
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
          scrollTrigger: { trigger: runway, start: "top top", end: "bottom bottom", scrub: true },
        });

        return () => {
          ScrollTrigger.removeEventListener("refreshInit", size);
          runway.style.height = "";
        };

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
      <DepthIntro label={`(${chapter.number}) ${chapter.title}`} titleId="work-title" lines={["Hackathons", "& projects"]} aside="built under pressure · shipped with care" target="[data-work-stage]" floats={FLOATS} />

      <div data-work-runway className="relative">
      <div data-work-stage className="relative flex min-h-svh flex-col justify-center overflow-hidden py-24 motion-safe:sticky motion-safe:top-0 motion-safe:h-svh motion-safe:py-0">
        <div
          data-track
          className="relative flex snap-x snap-mandatory items-center gap-[4vw] overflow-x-auto px-[clamp(1rem,4vw,3rem)] pb-6 [scrollbar-width:none] motion-safe:w-max motion-safe:snap-none motion-safe:overflow-visible motion-safe:pb-0 motion-safe:pr-[10vw] lg:motion-safe:pr-[12vw]"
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
            <p className="hud flex items-center gap-3 text-white/60 motion-safe:hidden" aria-hidden>
              Swipe to explore <span className="block h-px w-16 bg-white/40" /> →
            </p>
            <p className="hud hidden items-center gap-3 text-white/60 motion-safe:flex" aria-hidden>
              Keep scrolling <span className="block h-px w-16 bg-white/40" /> →
            </p>
          </header>

          {PROJECTS.map((p, i) => {
            const second = p.cover?.second;
            const winner = p.result === "Winner";
            const coverSizes = "(min-width: 1024px) 60vw, (min-width: 640px) 64vw, 82vw";
            const open = (e: MouseEvent<HTMLElement>) => {
              setOrigin(e.currentTarget.closest("[data-card]")?.querySelector("[data-card-frame]") as HTMLElement);
              setOpenIndex(i);
            };
            return (
            <article
              key={p.slug}
              data-card
              // a cover that can be swiped has to receive the gesture, so the card opens from here instead of the overlay
              data-cursor={second ? "Open" : undefined}
              onClick={second ? open : undefined}
              className="group relative w-[82vw] shrink-0 snap-center sm:w-[64vw] lg:w-[min(60vw,104svh)] lg:[perspective:1400px]"
            >
              <div data-card-tilt className="relative lg:will-change-transform lg:[transform-style:preserve-3d]">
                <div
                  data-card-frame
                  className={`relative overflow-hidden rounded-2xl bg-stage-2 shadow-2xl shadow-black/40 lg:aspect-auto lg:h-[60svh] ${second ? "aspect-[8/5]" : "aspect-[4/5] sm:aspect-[16/11]"}`}
                >
                  {second ? (
                    <CoverSlides
                      first={p.cover!}
                      second={second}
                      more={p.cover!.more}
                      sizes={coverSizes}
                      wrapSlide={(image, picture) =>
                        picture.still ? (
                          image
                        ) : (
                          <div data-card-art className="absolute inset-0">
                            {image}
                          </div>
                        )
                      }
                    />
                  ) : (
                    <div data-card-art className="absolute inset-0">
                      <div className="h-full w-full transition-transform duration-[1.4s] ease-[var(--ease-soft)] group-hover:scale-[1.06]">
                        {p.cover ? <Image src={p.cover.src} alt={p.cover.alt} fill sizes={coverSizes} className={`object-cover ${p.cover.position ?? ""}`} /> : <Plate kind={p.plate} distort />}
                      </div>
                    </div>
                  )}
                  {/* a win takes the top-left corner and the category label moves out of its way; on a screenshot it clears the product's logo */}
                  <span aria-hidden className={`hud absolute rounded-full bg-stage/80 px-3 py-1.5 text-white backdrop-blur-sm ${winner ? "bottom-4 left-4" : p.cover ? "right-4 top-4" : "left-4 top-4"}`}>
                    {p.kind} · {p.type}
                  </span>
                  {winner ? (
                    <span className="hud absolute left-4 top-4 flex items-center gap-2 rounded-2xl bg-stage/90 px-3 py-2 text-[#f2c14e] shadow-xl shadow-black/40 backdrop-blur-sm lg:flex-col lg:gap-1.5 lg:px-5 lg:py-4">
                      <GoldTrophy className="size-9 lg:size-16" /> {p.result}
                    </span>
                  ) : (
                    p.result && (
                      <span className="hud absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-[#e7eef5] px-3 py-1.5 text-[#0b0d10]">
                        <span aria-hidden>★</span> {p.result}
                      </span>
                    )
                  )}
                </div>

                <div className="relative mt-5 flex flex-col gap-2 px-1 sm:flex-row lg:[transform:translateZ(40px)] sm:items-end sm:justify-between">
                  <h3 data-card-title className="subheading">
                    {p.title.split(" ").map((w, wi) => (
                      <span key={wi} className="inline-block overflow-hidden pb-[0.06em] align-bottom">
                        <span className="inline-block">{w}&nbsp;</span>
                      </span>
                    ))}
                  </h3>
                  <p className="hud shrink-0 pb-2 text-white/60">
                    {[p.stack, p.year].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <p className="desc mt-1 max-w-md px-1">{p.summary}</p>
              </div>

              <button
                type="button"
                data-cursor="Open"
                aria-label={`Open the case study for ${p.title}`}
                onClick={second ? undefined : open}
                className={`absolute inset-0 z-10 ${second ? "pointer-events-none" : ""}`}
              >
                <span className="hud absolute right-3 top-3 flex items-center gap-2 rounded-full bg-white px-3 py-2 text-stage opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-within:opacity-100">
                  Open project <ArrowUpRight aria-hidden size={14} />
                </span>
              </button>
            </article>
            );
          })}

          {/* end panel */}
          <div className="relative flex w-[70vw] shrink-0 snap-center flex-col items-start gap-6 sm:w-[40vw] lg:w-[24vw]">
            <p className="subheading text-white/80">That&rsquo;s the code. Next, where I&rsquo;ve worked.</p>
            <p className="hud text-white/60">Next — Experience</p>
            <div className="relative h-16 w-16">
              <Fragment id="plate" className="left-0 top-0 text-white" />
            </div>
          </div>
        </div>

        {/* counter + progress */}
        <div
          aria-hidden
          className="absolute bottom-[clamp(1rem,2.4vw,1.75rem)] right-[clamp(1rem,4vw,3rem)] hidden items-end gap-6 motion-safe:flex [@media(max-height:760px)]:hidden"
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

      </div>

      <CaseStudy index={openIndex} origin={origin} onChange={setOpenIndex} onClose={() => setOpenIndex(null)} />
    </section>
  );
}
