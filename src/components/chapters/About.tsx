"use client";

import { Fragment as ReactFragment, useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { ABOUT, CHAPTERS, LINKS } from "@/lib/content";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/motion";
import { Plate } from "@/components/art/Plate";
import { Fragment } from "@/components/ui/Fragment";

const chapter = CHAPTERS[1];

/** where the face sits inside the portrait frame, as percentages of the frame */
const FACE = { left: 35, top: 34, width: 29, height: 20 };
/** what the face scan reports, cycled under the box */
const FACE_TAGS = ["Learning", "Building", "Shipping", "Curious"];
const FACE_LABEL = "Aakash · 0.99";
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
        gsap.from("[data-about-device]", {
          y: 120,
          rotate: 6,
          opacity: 0,
          duration: 1.6,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-about-head]", start: "top 70%" },
        });
        // the photo drifts and settles inside its frame as the section scrolls by
        gsap.fromTo(
          "[data-about-photo]",
          { scale: 1.22, yPercent: -6 },
          { scale: 1.04, yPercent: 4, ease: "none", scrollTrigger: { trigger: "[data-about-head]", start: "top bottom", end: "bottom top", scrub: true } },
        );

        // face scan: a sweep, then the brackets lock on and the label types itself
        const q = gsap.utils.selector(root);
        const label = q("[data-face-label-text]")[0] as HTMLElement;
        const typed = { n: 0 };
        gsap.set("[data-scan-grid]", { opacity: 0 });
        gsap.set("[data-scan-line]", { top: "-30%" });
        gsap.set("[data-face-corner]", { opacity: 0, scale: 1.8 });
        gsap.set("[data-face-chip]", { opacity: 0, y: 8 });
        label.textContent = "";
        gsap
          .timeline({ scrollTrigger: { trigger: "[data-about-head]", start: "top 60%" } })
          .to("[data-scan-grid]", { opacity: 0.55, duration: 0.4 }, 0.3)
          .to("[data-scan-line]", { top: "110%", duration: 1.5, ease: "power1.inOut" }, 0.3)
          .to("[data-face-corner]", { opacity: 1, scale: 1, duration: 0.6, stagger: 0.06, ease: "back.out(2.4)" }, 1.0)
          .to("[data-face-chip]", { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: "power3.out" }, 1.3)
          .to(typed, { n: FACE_LABEL.length, duration: 0.9, ease: "none", onUpdate: () => (label.textContent = FACE_LABEL.slice(0, Math.round(typed.n))) }, 1.35)
          .to("[data-scan-grid]", { opacity: 0.18, duration: 0.8 }, 1.9)
          .add(() => {
            // idle: a softer sweep every few seconds, and the tag cycles
            gsap.fromTo("[data-scan-line]", { top: "-30%" }, { top: "110%", duration: 1.8, ease: "power1.inOut", repeat: -1, repeatDelay: 3.2 });
            const tags = q("[data-face-tag]");
            const cycle = gsap.timeline({ repeat: -1 });
            tags.forEach((_, i) => {
              const next = tags[(i + 1) % tags.length];
              cycle
                .to(tags[i], { yPercent: -100, opacity: 0, duration: 0.45, ease: "power2.in" }, `+=1.8`)
                .fromTo(next, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: "power2.out" }, "<0.2");
            });
          });

        gsap.utils.toArray<HTMLElement>("[data-about-chip]").forEach((chip, i) => {
          gsap.fromTo(chip, { y: 80 + i * 40 }, { y: -60 - i * 30, ease: "none", scrollTrigger: { trigger: "[data-about-head]", start: "top bottom", end: "bottom top", scrub: true } });
        });

        // the phone tilts toward the pointer; a glare slides across the glass
        const pointerMm = gsap.matchMedia();
        pointerMm.add(MQ.fine, () => {
          const head = q("[data-about-head]")[0] as HTMLElement;
          const tilt = q("[data-about-tilt]")[0] as HTMLElement;
          const glare = q("[data-about-glare]")[0] as HTMLElement;
          const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.9, ease: "power3.out" });
          const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.9, ease: "power3.out" });
          const gx = gsap.quickTo(glare, "xPercent", { duration: 0.9, ease: "power3.out" });
          const gy = gsap.quickTo(glare, "yPercent", { duration: 0.9, ease: "power3.out" });
          const move = (e: PointerEvent) => {
            const r = tilt.getBoundingClientRect();
            const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 1.5)));
            const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * 1.2)));
            ry(nx * 14);
            rx(-ny * 10);
            gx(nx * 30);
            gy(ny * 30);
          };
          const leave = () => {
            rx(0);
            ry(0);
            gx(0);
            gy(0);
          };
          head.addEventListener("pointermove", move);
          head.addEventListener("pointerleave", leave);
          return () => {
            head.removeEventListener("pointermove", move);
            head.removeEventListener("pointerleave", leave);
          };
        });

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
          pointerMm.revert();
          label.textContent = FACE_LABEL;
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
          <h2 id="about-title" className="display whitespace-nowrap text-[clamp(3.6rem,9.6vw,10.5rem)] leading-[0.86] text-ink">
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
            className="hud absolute left-1/2 top-0 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-accent px-4 py-2 text-white shadow-lg shadow-accent/30 transition-transform hover:-translate-y-0.5 lg:left-auto lg:right-[12%] lg:translate-x-0"
          >
            Open my GitHub <ArrowUpRight aria-hidden size={14} />
          </a>
          {/* portrait in a device frame, with project plates floating around it */}
          <div data-about-device className="relative mt-10 w-[min(68vw,19rem)] [perspective:1100px]">
            <div data-about-tilt className="lift relative aspect-[9/17] overflow-hidden rounded-[2.4rem] border-[10px] border-navy bg-navy will-change-transform [transform-style:preserve-3d]">
              <div data-about-photo className="absolute inset-0 will-change-transform">
                <Image
                  src="/images/founder.png"
                  alt="Portrait of Aakash A"
                  fill
                  sizes="(min-width: 1024px) 19rem, 68vw"
                  className="object-cover"
                />
                <div aria-hidden className="pointer-events-none absolute inset-0">
                  <div className="absolute" style={{ left: `${FACE.left}%`, top: `${FACE.top}%`, width: `${FACE.width}%`, height: `${FACE.height}%` }}>
                    {["left-0 top-0 border-l-2 border-t-2", "right-0 top-0 border-r-2 border-t-2", "bottom-0 right-0 border-b-2 border-r-2", "bottom-0 left-0 border-b-2 border-l-2"].map((c) => (
                      <span key={c} data-face-corner className={`absolute size-4 border-accent-2 ${c}`} />
                    ))}
                    <span data-face-chip className="hud absolute -top-7 left-0 whitespace-nowrap rounded-sm bg-accent px-1.5 py-1 text-[0.55rem] text-white">
                      <span data-face-label-text>{FACE_LABEL}</span>
                      <span className="ml-0.5 inline-block w-1 animate-[blink_1s_steps(1)_infinite]">▍</span>
                    </span>
                    <span data-face-chip className="hud absolute -bottom-7 left-0 flex items-center gap-1.5 whitespace-nowrap rounded-sm bg-navy/80 px-1.5 py-1 text-[0.55rem] text-white backdrop-blur-sm">
                      <span className="size-1.5 rounded-full bg-accent-2" />
                      Status:
                      <span className="relative inline-grid h-[1.2em] overflow-hidden">
                        {FACE_TAGS.map((t, i) => (
                          <span key={t} data-face-tag className={`col-start-1 row-start-1 ${i ? "opacity-0" : ""}`}>
                            {t}
                          </span>
                        ))}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* AI face scan */}
              <div aria-hidden className="pointer-events-none absolute inset-0">
                <div
                  data-scan-grid
                  className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle,rgb(255_255_255/0.55)_1px,transparent_1.2px)] [background-size:14px_14px]"
                />
                <div data-scan-line className="absolute inset-x-0 -top-[30%] h-[22%] bg-gradient-to-b from-transparent via-accent-2/25 to-accent-2/45">
                  <div className="absolute inset-x-0 bottom-0 h-px bg-white shadow-[0_0_12px_2px_var(--accent-2)]" />
                </div>
              </div>

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy via-navy/70 to-transparent p-5 pt-16 text-white">
                <p className="display text-3xl leading-none">Aakash A</p>
                <p className="hud mt-2 text-white/70">AI · data · products</p>
              </div>
              <span aria-hidden className="absolute left-1/2 top-2 h-5 w-20 -translate-x-1/2 rounded-full bg-navy" />
              {/* glass glare that follows the pointer */}
              <div
                data-about-glare
                aria-hidden
                className="pointer-events-none absolute -inset-1/2 bg-[radial-gradient(circle_at_50%_50%,rgb(255_255_255/0.22)_0%,transparent_45%)] mix-blend-soft-light"
              />
            </div>
            {(["network", "vision", "loss"] as const).map((kind, i) => (
              <div
                key={kind}
                data-about-chip
                aria-hidden
                className={`absolute w-[44%] ${["-left-[38%] top-[14%]", "-right-[30%] top-[46%]", "-left-[26%] bottom-[6%]"][i]}`}
              >
                <div
                  className="lift overflow-hidden rounded-xl border border-line bg-surface"
                  style={{ "--r": `${[-8, 7, 4][i]}deg`, animation: `drift ${5 + i * 1.3}s ease-in-out ${i * -1.7}s infinite` } as React.CSSProperties}
                >
                  <div className="aspect-[4/3]">
                    <Plate kind={kind} />
                  </div>
                </div>
              </div>
            ))}
          </div>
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
        <p data-about-intro className="text-[clamp(1.6rem,3.2vw,3rem)] font-light leading-[1.18] tracking-tight text-ink-2 lg:col-span-3 lg:col-start-2 lg:max-w-[30ch]">
          <Intro text={ABOUT.intro} />
        </p>

        <dl className="grid gap-px border-y border-line lg:col-span-4 lg:grid-cols-4">
          {ABOUT.stats.map((s, i) => (
            <div key={s.label} className={`grid gap-3 py-8 ${i === 0 ? "lg:col-start-2" : ""}`}>
              <dd className="display order-1 text-[clamp(4.5rem,9vw,8rem)] leading-[0.85] text-ink">{s.value}</dd>
              <dt className="order-2 grid gap-1">
                <span className="hud text-ink">{s.label}</span>
                <span className="hud text-ink-2">{s.sub}</span>
              </dt>
            </div>
          ))}
        </dl>

        <p data-about-statement aria-label={ABOUT.statement.join(" ")} className="display text-giant text-ink lg:col-span-4">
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
