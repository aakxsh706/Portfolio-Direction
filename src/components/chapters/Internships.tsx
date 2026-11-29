"use client";

import { useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { chapterById, INTERNSHIPS, type Internship } from "@/lib/content";
import { gsap, MQ, ScrollTrigger, SplitText, useGSAP } from "@/lib/motion";

const chapter = chapterById("experience");
const done = INTERNSHIPS.filter((i) => i.end).length;

/**
 * A timeline: the spine draws itself as you scroll, each stop lights up as the
 * line reaches it, and every stop carries a loading bar (finished ones count
 * 000 → 100; the current one keeps sweeping) plus a details dropdown.
 * The markup is the end state, so reduced motion (and no JS) shows it whole.
 */
function Stop({ item, n }: { item: Internship; n: number }) {
  const live = item.end === null;
  const [open, setOpen] = useState(false);
  const panelId = useId();

  const facts: [string, string][] = [
    ["Organisation", item.org],
    ["Role", item.role],
    ["Type", item.kind],
    ["From", item.start],
    ["To", item.end ?? "Present"],
    ["Status", live ? "In progress" : "Complete"],
  ];

  return (
    <li data-intern={live ? "live" : "done"} className="relative pb-[clamp(2.5rem,6vw,4.5rem)] pl-[clamp(2.75rem,6vw,5rem)] last:pb-0">
      {/* timeline marker, centred on the spine */}
      <span data-intern-node aria-hidden className="absolute left-0 top-1 grid size-6 place-items-center">
        {live && <span className="absolute inset-0 animate-ping rounded-full bg-accent-2/40" />}
        <span className={`relative size-3.5 rounded-full border-2 ${live ? "border-accent-2 bg-bg" : "border-ink bg-ink"}`} />
      </span>

      <div className="grid gap-6">
        <div className="hud flex flex-wrap items-center gap-x-5 gap-y-2 text-ink-2">
          <span className="text-accent-ink">
            {String(n).padStart(2, "0")} / {String(INTERNSHIPS.length).padStart(2, "0")}
          </span>
          <span>
            {item.start} — {item.end ?? "Present"}
          </span>
          <span className="inline-flex items-center gap-2 text-ink">
            <span aria-hidden className={`size-1.5 rounded-full ${live ? "animate-[blink_1.1s_steps(1)_infinite] bg-accent-2" : "bg-ink"}`} />
            <span data-intern-status>{live ? "In progress" : "Complete"}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div>
            <h3 className="subheading text-ink">{item.org}</h3>
            <p className="desc mt-2">
              {item.kind} · {item.role}
            </p>
          </div>
          <p aria-hidden className="font-pixel text-[clamp(2.75rem,6vw,5rem)] leading-none text-ink tabular-nums">
            {live ? (
              <>
                <span className="text-ink-2">···</span>
                <span className="animate-[blink_1s_steps(1)_infinite] text-accent-2">_</span>
              </>
            ) : (
              <>
                <span data-intern-count>100</span>
                <span className="text-ink-2">%</span>
              </>
            )}
          </p>
        </div>

        <div>
          <div
            role="progressbar"
            aria-label={`${item.org} progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={live ? undefined : 100}
            aria-valuetext={live ? `In progress since ${item.start}` : `Completed ${item.start} to ${item.end}`}
            className="relative h-3 overflow-hidden rounded-full border border-line bg-surface"
          >
            {live ? (
              <>
                <span aria-hidden className="absolute inset-0 bg-[repeating-linear-gradient(-45deg,var(--accent)_0_6px,transparent_6px_12px)] opacity-35" />
                <span aria-hidden className="absolute inset-y-0 left-0 w-2/5 animate-[load-sweep_1.8s_var(--ease-cine)_infinite] bg-[linear-gradient(90deg,transparent,var(--accent-2),transparent)] motion-reduce:hidden" />
              </>
            ) : (
              <span data-intern-fill aria-hidden className="absolute inset-0 origin-left rounded-full bg-[linear-gradient(90deg,var(--accent),var(--ink))]" />
            )}
          </div>
          <div className="hud mt-3 flex justify-between text-ink-2">
            <span>{item.start}</span>
            <span className={live ? "text-accent-ink" : undefined}>{item.end ?? "Present"}</span>
          </div>
        </div>

        {/* details dropdown */}
        <div className="border-t border-line">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((o) => !o)}
            className="hud flex w-full items-center justify-between py-4 text-left text-ink transition-opacity hover:opacity-70"
          >
            <span>{open ? "Hide details" : "Details"}</span>
            <ChevronDown aria-hidden className={`size-4 transition-transform duration-500 ease-[var(--ease-soft)] ${open ? "rotate-180" : ""}`} />
          </button>
          <div
            id={panelId}
            role="region"
            aria-label={`${item.org} details`}
            inert={!open}
            onTransitionEnd={(e) => e.propertyName === "grid-template-rows" && ScrollTrigger.refresh()}
            className={`grid transition-[grid-template-rows] duration-500 ease-[var(--ease-soft)] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
          >
            <div className="overflow-hidden">
              <div className={`grid gap-6 pb-6 transition-[opacity,translate] duration-500 ease-[var(--ease-soft)] ${open ? "translate-y-0 opacity-100 delay-150" : "-translate-y-3 opacity-0"}`}>
                <p className="desc max-w-[60ch]">{item.summary}</p>
                <dl className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3">
                  {facts.map(([k, v]) => (
                    <div key={k} className="grid gap-1 bg-bg p-4">
                      <dt className="hud text-ink-2">{k}</dt>
                      <dd className="text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

/**
 * The handoff from Projects. Projects moves sideways; this chapter runs down.
 * So the bridge turns the corner: a giant outlined title keeps the sideways
 * motion and fills in, then a line draws in from the right and bends 90°
 * downward exactly where the timeline's spine sits, and the chapter appears
 * around it. Scrubbed by scroll; reduced motion skips it.
 */
function Bridge() {
  return (
    <div data-intern-bridge aria-hidden className="relative hidden h-[220svh] text-white motion-safe:block">
      <div data-bridge-panel className="sticky top-0 z-10 h-svh overflow-hidden bg-stage [--spine-x:25%]">
        <div data-bridge-word className="display absolute bottom-[calc(50%+1.25rem)] left-0 whitespace-nowrap text-[clamp(4rem,15vw,16rem)] leading-[0.8]">
          <span className="block text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.45)]">{chapter.title}</span>
          <span data-bridge-fill className="absolute inset-0 block text-white [clip-path:inset(0_100%_0_0)]">
            {chapter.title}
          </span>
        </div>

        <div data-bridge-hud className="hud absolute left-[clamp(1rem,4vw,3rem)] right-[clamp(1rem,4vw,3rem)] top-[calc(50%+1.25rem)] flex justify-between text-white/60">
          <span>({chapter.number})</span>
          <span>
            {INTERNSHIPS.length} stops · {INTERNSHIPS[0].start} — {INTERNSHIPS[INTERNSHIPS.length - 1].end ?? "Present"}
          </span>
        </div>

        {/* the line: in from the right, then down the spine */}
        <span data-bridge-h className="absolute right-0 top-1/2 h-px origin-right scale-x-0 bg-white" style={{ left: "var(--spine-x)" }} />
        <span data-bridge-v className="absolute bottom-0 top-1/2 w-px origin-top scale-y-0 bg-[linear-gradient(180deg,#fff,var(--accent))]" style={{ left: "var(--spine-x)" }} />
        <span
          data-bridge-node
          className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full border-2 border-white bg-stage shadow-[0_0_18px_4px_rgba(231,238,245,0.35)]"
          style={{ left: "calc(var(--spine-x) + 0.5px)" }}
        />
      </div>
    </div>
  );
}

export function Internships() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // bridge from Projects: the sideways title, then the line turning the corner
        const panel = root.current!.querySelector<HTMLElement>("[data-bridge-panel]")!;
        const word = root.current!.querySelector<HTMLElement>("[data-bridge-word]")!;
        const spine = root.current!.querySelector<HTMLElement>("[data-timeline]")!;
        // the corner lands on the real spine: the timeline's left edge plus the marker's centre
        const placeCorner = () => panel.style.setProperty("--spine-x", `${spine.getBoundingClientRect().left + 11}px`);
        placeCorner();
        ScrollTrigger.addEventListener("refreshInit", placeCorner);

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: "[data-intern-bridge]", start: "top 60%", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
          })
          // the title keeps Projects' sideways motion, gliding in from the right edge
          .fromTo(word, { x: () => window.innerWidth }, { x: () => (window.innerWidth - word.offsetWidth) / 2, duration: 3, ease: "power3.out" }, 0)
          .to("[data-bridge-fill]", { clipPath: "inset(0 0% 0 0)", duration: 2.4, ease: "power1.inOut" }, 0.8)
          .from("[data-bridge-hud]", { opacity: 0, duration: 0.8 }, 1.6)
          // a line draws in from the right...
          .to("[data-bridge-h]", { scaleX: 1, duration: 1.2, ease: "power2.inOut" }, 2.6)
          // ...turns the corner...
          .to("[data-bridge-node]", { scale: 1, duration: 0.4, ease: "back.out(3)" }, 3.75)
          // ...and runs down where the timeline begins
          .to("[data-bridge-v]", { scaleY: 1, duration: 1.2, ease: "power2.in" }, 4)
          .to([word, "[data-bridge-hud]"], { y: -50, opacity: 0, duration: 1, ease: "power2.in" }, 4.5)
          .to("[data-bridge-h]", { scaleX: 0, duration: 1, ease: "power2.in" }, 4.6)
          // the room clears, leaving the chapter that was underneath
          // (the line goes first, so it never crosses the chapter heading)
          .to(["[data-bridge-v]", "[data-bridge-node]"], { opacity: 0, duration: 0.5 }, 5.1)
          .to(panel, { backgroundColor: "rgba(11,13,16,0)", duration: 0.9, ease: "power2.out" }, 5.4);

        const head = SplitText.create("[data-intern-line]", { type: "lines", mask: "lines", linesClass: "split-mask" });
        gsap.from(head.lines, { yPercent: 110, duration: 1.3, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: "[data-intern-bridge]", start: "bottom 115%" } });

        // the overall loader under the heading fills to the share of finished internships
        gsap.from("[data-intern-total]", { scaleX: 0, duration: 1.6, ease: "power2.inOut", scrollTrigger: { trigger: "[data-intern-bridge]", start: "bottom 110%" } });

        // the spine draws with the scroll
        gsap.fromTo(
          "[data-spine-fill]",
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-timeline]", start: "top 65%", end: "bottom 65%", scrub: 0.6 } },
        );

        gsap.utils.toArray<HTMLElement>("[data-intern]").forEach((row) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 65%" } });
          // the stop lights up when the line reaches it, then the entry slides in from the spine
          tl.from(row.querySelector("[data-intern-node]"), { scale: 0, duration: 0.7, ease: "back.out(3)" }).from(
            row.querySelector(":scope > div"),
            { x: -40, opacity: 0, duration: 1, ease: "expo.out" },
            0.1,
          );

          if (row.dataset.intern === "done") {
            const countEl = row.querySelector<HTMLElement>("[data-intern-count]")!;
            const statusEl = row.querySelector<HTMLElement>("[data-intern-status]")!;
            const counter = { v: 0 };
            const render = () => (countEl.textContent = String(Math.round(counter.v)).padStart(3, "0"));
            render();
            statusEl.textContent = "Loading";
            tl.from(row.querySelector("[data-intern-fill]"), { scaleX: 0, duration: 2.4, ease: "power2.inOut" }, 0.3)
              .to(counter, { v: 100, duration: 2.4, ease: "power2.inOut", onUpdate: render }, 0.3)
              .add(() => (statusEl.textContent = "Complete"));
          }
        });

        return () => {
          head.revert();
          ScrollTrigger.removeEventListener("refreshInit", placeCorner);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id={chapter.id} data-chapter={chapter.index} aria-labelledby="experience-title" className="ambient relative bg-bg">
      <Bridge />
      <div className="relative px-[clamp(1rem,4vw,3rem)] pb-[14svh] pt-[16svh] motion-safe:-mt-[100svh]">
        <header data-intern-head className="grid gap-10 lg:grid-cols-4">
          <p className="hud text-ink">
            ({chapter.number}) {chapter.title}
          </p>
          <div className="lg:col-span-3">
            <h2 id="experience-title" className="heading text-ink">
              <span data-intern-line className="block">
                Still
              </span>
              <span data-intern-line className="block text-accent">
                loading
              </span>
            </h2>
            <div className="mt-[6svh] max-w-xl">
              <div className="hud flex justify-between text-ink-2">
                <span>Experience</span>
                <span>
                  {done} of {INTERNSHIPS.length} complete
                </span>
              </div>
              <div aria-hidden className="mt-3 h-px w-full bg-line">
                <div data-intern-total className="h-px origin-left bg-ink" style={{ width: `${(done / INTERNSHIPS.length) * 100}%` }} />
              </div>
            </div>
          </div>
        </header>

        <div className="mt-[10svh] lg:grid lg:grid-cols-4">
          <ol data-timeline className="relative lg:col-span-3 lg:col-start-2">
            {/* spine: a faint track with a bright fill that grows with the scroll */}
            <span aria-hidden className="absolute bottom-0 left-[11px] top-4 w-px bg-line">
              <span data-spine-fill className="absolute inset-0 origin-top bg-[linear-gradient(180deg,var(--ink),var(--accent))]" />
            </span>
            {INTERNSHIPS.map((item, i) => (
              <Stop key={`${item.org}-${item.start}`} item={item} n={i + 1} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
