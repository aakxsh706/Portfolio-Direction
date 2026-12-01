"use client";

import { useEffect, useRef, useState } from "react";
import { chapterById, SKILLS } from "@/lib/content";
import { gsap, MQ, ScrollTrigger, SplitText, useGSAP } from "@/lib/motion";
import { hasGlyph, ToolGlyph, toolColor } from "@/components/ui/ToolGlyph";
import { RollText } from "@/components/ui/RollText";

const chapter = chapterById("skills");
/** each group's signature tool: its colour tints the card, its logo sits large in the background */
const LEAD: Record<string, string> = { "AI & data": "Python", Web: "React", Design: "Figma", Video: "Cinematic editing" };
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
          <li
            key={i}
            data-tool={t}
            aria-hidden={i >= items.length}
            // the wave sweeps along the row: each chip lights up a beat after the one before
            style={{ "--tc": toolColor(t), "--wd": `${(i % items.length) * 85}ms` } as React.CSSProperties}
            className="tool-chip-el group/tool flex items-center whitespace-nowrap rounded-full border border-line bg-surface/50 px-5 py-2.5 text-[clamp(0.95rem,1.3vw,1.15rem)] text-ink transition-[border-color,background-color,transform] duration-500 hover:-translate-y-0.5 hover:border-[var(--tc)] hover:bg-[color-mix(in_srgb,var(--tc)_14%,transparent)]"
          >
            <span className="tool-chip-glyph grid w-0 place-items-center overflow-hidden opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tool:mr-2.5 group-hover/tool:w-5 group-hover/tool:opacity-100">
              <ToolGlyph tool={t} size={18} onDark />
            </span>
            <RollText text={t} color={toolColor(t)} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Hovering a tool shows its logo on a small card that follows the pointer. Mouse and trackpad only:
 * touch screens have no hover. The card moves with quickTo, so following the pointer re-renders
 * nothing; React only re-renders when the tool under the pointer changes.
 */
function ToolHover({ scope }: { scope: React.RefObject<HTMLElement | null> }) {
  const card = useRef<HTMLDivElement>(null);
  const glyph = useRef<HTMLDivElement>(null);
  const [tool, setTool] = useState<string | null>(null);

  // each new tool's logo pops in with a little spin
  useEffect(() => {
    if (!tool || !glyph.current || window.matchMedia(MQ.reduce).matches) return;
    gsap.fromTo(glyph.current, { scale: 0.35, rotation: -24 }, { scale: 1, rotation: 0, duration: 0.55, ease: "back.out(2.6)", overwrite: "auto" });
  }, [tool]);

  useEffect(() => {
    const area = scope.current;
    const el = card.current;
    if (!area || !el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduce = window.matchMedia(MQ.reduce).matches;
    const x = gsap.quickTo(el, "x", { duration: reduce ? 0 : 0.45, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: reduce ? 0 : 0.45, ease: "power3.out" });
    // the card leans into the direction the pointer moves, then settles back upright
    const lean = gsap.quickTo(el, "rotation", { duration: 0.5, ease: "power3.out" });
    let lastX = 0;
    let settle = 0;
    let current: string | null = null;
    const onMove = (e: PointerEvent) => {
      const name = (e.target as Element).closest?.("[data-tool]")?.getAttribute("data-tool") ?? null;
      const next = name && hasGlyph(name) ? name : null;
      if (next !== current) {
        // first appearance: start at the pointer instead of flying in from the last spot
        if (!current && next) gsap.set(el, { x: e.clientX + 22, y: e.clientY + 22 });
        current = next;
        setTool(next);
        gsap.to(el, { autoAlpha: next ? 1 : 0, scale: next ? 1 : 0.85, duration: reduce ? 0 : 0.3, ease: next ? "back.out(2)" : "power2.out", overwrite: "auto" });
      }
      x(e.clientX + 22);
      y(e.clientY + 22);
      if (!reduce) {
        lean(gsap.utils.clamp(-14, 14, (e.clientX - lastX) * 0.9));
        window.clearTimeout(settle);
        settle = window.setTimeout(() => lean(0), 90);
      }
      lastX = e.clientX;
    };
    const onLeave = () => {
      current = null;
      setTool(null);
      gsap.to(el, { autoAlpha: 0, scale: 0.85, duration: 0.25, overwrite: "auto" });
    };
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);
    return () => {
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
      window.clearTimeout(settle);
    };
  }, [scope]);

  return (
    <div
      ref={card}
      aria-hidden
      className="pointer-events-none invisible fixed left-0 top-0 z-[70] origin-top-left scale-[0.85] opacity-0"
    >
      <div className="grid w-36 justify-items-center gap-3 rounded-2xl bg-[#e7eef5] px-4 pb-3 pt-5 shadow-2xl shadow-black/60">
        <div ref={glyph}>{tool && <ToolGlyph tool={tool} size={56} />}</div>
        <span className="hud text-center text-[#0b0d10]">{tool}</span>
      </div>
    </div>
  );
}

export function Skills() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // the heading assembles letter by letter, each one flipping up into place
        const head = SplitText.create("[data-skills-line]", { type: "lines,chars", mask: "lines", linesClass: "split-mask" });
        gsap.from(head.chars, {
          yPercent: 100,
          rotationX: -95,
          opacity: 0,
          transformPerspective: 700,
          transformOrigin: "50% 100%",
          duration: 1.1,
          stagger: 0.035,
          ease: "back.out(1.6)",
          scrollTrigger: { trigger: "[data-skills-head]", start: "top 78%" },
        });

        // the colour wave, once per area as it lands
        const wave = (selector: string, start: string, delay = 0) =>
          ScrollTrigger.create({
            trigger: selector,
            start,
            once: true,
            onEnter: () => gsap.delayedCall(delay, () => root.current?.querySelector(selector)?.classList.add("tools-wave")),
          });
        wave("[data-tool-rows]", "top 80%", 0.35);
        wave("[data-skill-grid]", "top 80%", 0.9);

        gsap.utils.toArray<HTMLElement>("[data-skill-group]").forEach((g, i) => {
          // the group cards flip up into place one after another
          gsap.fromTo(
            g,
            { y: 70, rotationX: -28, opacity: 0, transformPerspective: 1100, transformOrigin: "50% 0%" },
            { y: 0, rotationX: 0, opacity: 1, duration: 1.2, delay: i * 0.12, ease: "expo.out", clearProps: "transform,opacity", scrollTrigger: { trigger: "[data-skill-grid]", start: "top 85%" } },
          );
          // "7 tools" counts up
          const count = g.querySelector<HTMLElement>("[data-tool-count]")!;
          gsap.from(count, { textContent: 0, snap: { textContent: 1 }, duration: 1.4, delay: 0.3 + i * 0.12, ease: "power2.out", scrollTrigger: { trigger: "[data-skill-grid]", start: "top 85%" } });
          // explicit 0 → 1 and cleared afterwards, so the hover styles below own these items from then on
          gsap.fromTo(
            g.querySelectorAll("li"),
            { x: -14, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.7, stagger: 0.04, delay: 0.25 + i * 0.08, ease: "power3.out", clearProps: "opacity,transform", scrollTrigger: { trigger: "[data-skill-grid]", start: "top 85%" } },
          );
        });
        // the scrolling rows react to how you scroll: faster and leaning with a quick scroll, backwards
        // when scrolling up, easing back to their normal drift. Phones included.
        const rowsWrap = root.current!.querySelector<HTMLElement>("[data-tool-rows]")!;
        const runs = gsap.utils.toArray<HTMLElement>("ul", rowsWrap).flatMap((ul) => ul.getAnimations());
        const lean = gsap.quickTo(rowsWrap, "skewX", { duration: 0.6, ease: "power3.out" });
        const speed = { v: 1 };
        const applySpeed = () => runs.forEach((a) => (a.playbackRate = speed.v));
        ScrollTrigger.create({
          trigger: rowsWrap,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const v = self.getVelocity();
            const dir = v < 0 ? -1 : 1;
            gsap.to(speed, { v: dir * gsap.utils.clamp(1, 7, 1 + Math.abs(v) / 300), duration: 0.25, overwrite: true, onUpdate: applySpeed });
            gsap.to(speed, { v: dir, duration: 1.4, delay: 0.3, ease: "power2.out", onUpdate: applySpeed });
            lean(gsap.utils.clamp(-7, 7, -v / 320));
            gsap.delayedCall(0.15, () => lean(0));
          },
        });

        // afterwards it stays alive: every few seconds one tool on screen does a small roll
        const section = ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top" });
        const ping = window.setInterval(() => {
          if (!section.isActive || document.hidden || root.current?.querySelector("[data-tool]:hover")) return;
          const onScreen = gsap.utils.toArray<HTMLElement>("[data-tool]", root.current).filter((el) => {
            const r = el.getBoundingClientRect();
            return r.top > 60 && r.bottom < window.innerHeight - 40 && r.left > 40 && r.right < window.innerWidth - 40;
          });
          const pick = onScreen[Math.floor(Math.random() * onScreen.length)];
          if (!pick) return;
          pick.classList.add("tool-ping");
          window.setTimeout(() => pick.classList.remove("tool-ping"), 1700);
        }, 2600);

        // desktop: the light and the background logo follow the pointer inside each card
        const offPointer = gsap.utils.toArray<HTMLElement>("[data-skill-group]").map((card) => {
          const move = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            const r = card.getBoundingClientRect();
            const fx = (e.clientX - r.left) / r.width;
            const fy = (e.clientY - r.top) / r.height;
            card.style.setProperty("--mx", `${fx * 100}%`);
            card.style.setProperty("--my", `${fy * 100}%`);
            card.style.setProperty("--px", `${(fx - 0.5) * 2}`);
            card.style.setProperty("--py", `${(fy - 0.5) * 2}`);
          };
          card.addEventListener("pointermove", move);
          return () => card.removeEventListener("pointermove", move);
        });

        return () => {
          head.revert();
          window.clearInterval(ping);
          offPointer.forEach((off) => off());
          runs.forEach((a) => (a.playbackRate = 1));
        };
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

        <div data-tool-rows className="mt-[8svh] grid origin-center gap-3" aria-label="All tools">
          <Marquee items={ALL.slice(0, half)} />
          <Marquee items={ALL.slice(half)} reverse />
        </div>

        <div data-skill-grid className="skill-cols mt-[10svh] grid gap-px border-y border-line bg-line px-0 sm:grid-cols-2">
          {SKILLS.map((g, i) => (
            <div
              key={g.title}
              data-skill-group
              style={{ "--gc": toolColor(LEAD[g.title]), "--mx": "50%", "--my": "30%", "--px": "0", "--py": "0" } as React.CSSProperties}
              className="group/card relative grid min-w-0 content-start gap-6 overflow-hidden bg-bg p-[clamp(1.25rem,2.5vw,2rem)] transition-shadow duration-500 hover:shadow-[inset_0_0_0_1px_var(--gc)]"
            >
              {/* a soft light in the group's colour that follows the pointer */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/card:opacity-100"
                style={{ background: "radial-gradient(380px circle at var(--mx) var(--my), color-mix(in srgb, var(--gc) 16%, transparent), transparent 65%)" }}
              />
              {/* the group's signature logo, large and faint; it straightens, grows and drifts with the pointer */}
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-12 -right-12 opacity-[0.07] transition-[opacity,rotate,scale,translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [rotate:-14deg] group-hover/card:opacity-[0.16] group-hover/card:[rotate:0deg] group-hover/card:[scale:1.12]"
                style={{ translate: "calc(var(--px) * 26px) calc(var(--py) * 26px)" }}
              >
                <ToolGlyph tool={LEAD[g.title]} size={230} onDark />
              </div>
              <div className="relative flex items-baseline justify-between">
                <span className="hud text-accent-ink">{String(i + 1).padStart(2, "0")}</span>
                <span className="hud text-ink-2">
                  <span data-tool-count>{g.tools.length}</span> tools
                </span>
              </div>
              <div className="relative">
                <h3 className="subheading text-ink transition-colors duration-500 group-hover/card:text-[var(--gc)]">{g.title}</h3>
                <p className="desc mt-2">{g.note}</p>
              </div>
              <ul className="relative grid gap-2.5 [&:has(>li:hover)>li:not(:hover)>*]:opacity-35">
                {g.tools.map((t, j) => (
                  <li
                    key={t}
                    data-tool={t}
                    style={{ "--wd": `${i * 160 + j * 110}ms` } as React.CSSProperties}
                    className="group/tool flex w-fit cursor-default items-center gap-3 text-ink [&>*]:transition-opacity [&>*]:duration-300">
                    <span aria-hidden className="relative grid size-4 place-items-center">
                      <span className="tool-dot size-1.5 rounded-full bg-accent transition-transform duration-300 group-hover/tool:scale-0" />
                      <span className="tool-glyph absolute inset-0 grid scale-0 place-items-center transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/tool:scale-100">
                        <ToolGlyph tool={t} size={16} onDark />
                      </span>
                    </span>
                    <span className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tool:translate-x-1">
                      <RollText text={t} color={toolColor(t)} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <ToolHover scope={root} />
    </section>
  );
}
