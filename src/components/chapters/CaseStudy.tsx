"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, X, ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/lib/content";
import { gsap, prefersReducedMotion, SplitText } from "@/lib/motion";
import { Plate } from "@/components/art/Plate";
import { useLenis } from "@/components/chrome/SmoothScroll";
import { CoverSlides } from "@/components/ui/CoverSlides";
import { GoldTrophy } from "@/components/ui/GoldTrophy";

/** a screenshot is pinned to its top-left; in the full view it's shown whole rather than cropped */
const isScreen = (position?: string) => !position || position === "object-left-top";

/**
 * Full-screen case study in a native <dialog>. It expands out of the card that
 * opened it (clip-path from the card's rectangle) and collapses back into it.
 */
export function CaseStudy({
  index,
  origin,
  onChange,
  onClose,
}: {
  index: number | null;
  origin: HTMLElement | null;
  onChange: (i: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const open = index !== null;
  const project = PROJECTS[index ?? 0];

  const rectInset = () => {
    if (!origin) return "inset(50% 50% 50% 50%)";
    const r = origin.getBoundingClientRect();
    return `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)`;
  };

  // open / close choreography
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      lenis?.stop();
      if (!prefersReducedMotion()) {
        gsap.fromTo(d, { clipPath: rectInset() }, { clipPath: "inset(0px 0px 0px 0px)", duration: 1.1, ease: "expo.inOut" });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- origin is read at open time only
  }, [open, lenis]);

  // content entrance on open and when switching projects
  useEffect(() => {
    if (!open || !body.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const title = SplitText.create("[data-cs-title]", { type: "words", mask: "words", wordsClass: "split-mask" });
      gsap
        .timeline({ delay: 0.35 })
        .from(title.words, { yPercent: 110, duration: 1.2, stagger: 0.05, ease: "expo.out" })
        .from("[data-cs-fade]", { opacity: 0, y: 24, duration: 1, stagger: 0.07, ease: "expo.out" }, 0.15)
        .fromTo("[data-cs-plate]", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut" }, 0)
        .from("[data-cs-plate] svg", { scale: 1.25, duration: 1.8, ease: "expo.out" }, 0);
      return () => title.revert();
    }, body);
    body.current.scrollTop = 0;
    return () => ctx.revert();
  }, [open, index]);

  const close = () => {
    const d = dialog.current;
    if (!d) return;
    const done = () => {
      d.close();
      lenis?.start();
      onClose();
    };
    if (prefersReducedMotion()) return done();
    gsap.to(d, { clipPath: rectInset(), duration: 0.9, ease: "expo.inOut", onComplete: done });
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="case-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      className="fixed inset-0 m-0 h-svh max-h-none w-screen max-w-none bg-bg p-0 text-ink backdrop:bg-transparent"
    >
      {open && (
        <div ref={body} data-lenis-prevent className="h-full overflow-y-auto">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-bg/85 px-[clamp(1rem,4vw,3rem)] py-4 backdrop-blur-md">
            <p className="hud text-ink-2">
              <span className="text-accent-ink">Project {project.number}</span> / {String(PROJECTS.length).padStart(2, "0")}
            </p>
            <button
              type="button"
              autoFocus
              data-cursor="Close"
              onClick={close}
              className="group flex h-11 items-center gap-3 rounded-full border border-line pl-4 pr-3 transition-colors hover:border-accent"
            >
              <span className="hud">Close</span>
              <X aria-hidden size={18} strokeWidth={1.4} className="transition-transform duration-500 group-hover:rotate-90" />
            </button>
          </div>

          <article key={index} className="grid gap-[clamp(2rem,5vw,5rem)] px-[clamp(1rem,4vw,3rem)] pb-16 pt-6 lg:grid-cols-[1.25fr_1fr]">
            <div data-cs-plate className={`lift relative overflow-hidden rounded-2xl lg:sticky lg:top-24 ${project.cover ? "aspect-[8/5] bg-[#0b0d10] lg:self-start" : "aspect-[4/3] lg:aspect-auto lg:h-[calc(100svh-8rem)]"}`}>
              {project.cover?.second ? (
                <CoverSlides first={project.cover} second={project.cover.second} more={project.cover.more} sizes="(min-width: 1024px) 50vw, 100vw" priority showWholeScreens />
              ) : project.cover ? (
                <Image src={project.cover.src} alt={project.cover.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" priority className={isScreen(project.cover.position) ? "object-contain" : `object-cover ${project.cover.position ?? ""}`} />
              ) : (
                <Plate kind={project.plate} label={`Illustration of ${project.title}`} />
              )}
            </div>

            <div className="flex flex-col gap-10 lg:py-6">
              <header className="grid gap-5">
                {project.result === "Winner" && (
                  <p data-cs-fade className="hud flex w-fit items-center gap-3 rounded-2xl border border-[#f2c14e]/40 px-4 py-3 text-[#f2c14e]">
                    <GoldTrophy className="size-12 lg:size-14" /> {project.result}
                  </p>
                )}
                <p data-cs-fade className="hud text-ink-2">
                  {[project.kind, project.result !== "Winner" && project.result, project.type, project.year].filter(Boolean).join(" · ")}
                </p>
                <h2 id="case-title" data-cs-title className="heading">
                  {project.title}
                </h2>
                <p data-cs-fade className="desc">
                  {project.summary}
                </p>
              </header>

              <div className="hairline" data-cs-fade />

              {project.story.map((p, i) => (
                <p key={i} data-cs-fade className="desc max-w-prose">
                  {p}
                </p>
              ))}

              <dl data-cs-fade className="grid grid-cols-3 gap-4 border-y border-line py-6">
                {project.facts.map((f) => (
                  <div key={f.label} className="grid gap-2">
                    <dt className="hud text-ink-2">{f.label}</dt>
                    <dd className="display text-3xl">{f.value}</dd>
                  </div>
                ))}
              </dl>

              {project.link && (
                <a data-cs-fade href={project.link.href} target="_blank" rel="noreferrer" data-cursor="Open" className="hud flex w-fit items-center gap-2 rounded-full bg-white px-4 py-3 text-black transition-transform hover:-translate-y-0.5">
                  {project.link.label} <ArrowUpRight aria-hidden size={14} />
                </a>
              )}

              <nav data-cs-fade aria-label="More projects" className="mt-auto flex items-center justify-between gap-4">
                <button
                  type="button"
                  data-cursor="Previous"
                  onClick={() => onChange((index! - 1 + PROJECTS.length) % PROJECTS.length)}
                  className="group flex items-center gap-3 text-left"
                >
                  <ArrowLeft aria-hidden size={18} strokeWidth={1.4} className="transition-transform group-hover:-translate-x-1" />
                  <span>
                    <span className="hud block text-ink-2">Previous project</span>
                    <span className="display text-xl">{PROJECTS[(index! - 1 + PROJECTS.length) % PROJECTS.length].title}</span>
                  </span>
                </button>
                <button
                  type="button"
                  data-cursor="Next"
                  onClick={() => onChange((index! + 1) % PROJECTS.length)}
                  className="group flex items-center gap-3 text-right"
                >
                  <span>
                    <span className="hud block text-ink-2">Next project</span>
                    <span className="display text-xl">{PROJECTS[(index! + 1) % PROJECTS.length].title}</span>
                  </span>
                  <ArrowRight aria-hidden size={18} strokeWidth={1.4} className="transition-transform group-hover:translate-x-1" />
                </button>
              </nav>
            </div>
          </article>
        </div>
      )}
    </dialog>
  );
}
