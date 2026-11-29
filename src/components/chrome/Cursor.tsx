"use client";

import { useEffect, useRef, useState } from "react";
import { useJourney } from "@/lib/journey";
import { gsap, MQ, useGSAP } from "@/lib/motion";

/**
 * Two cursors for two worlds, on fine pointers only (touch devices and
 * reduced-motion visitors keep the native cursor):
 *  - during the story, a retro pixel-art arrow that tilts on hover, shows
 *    labels in a pixel tag, and throws square sparks on click;
 *  - on the portfolio, a glowing orb trailed by a comet tail of fading dots.
 *    It pulses gently at rest, swells and brightens over links with the label
 *    beside it, and bursts into sparkles on click.
 */

// classic arrow on a 12×19 grid: "#" outline, "o" fill
const ARROW = [
  "#",
  "##",
  "#o#",
  "#oo#",
  "#ooo#",
  "#oooo#",
  "#ooooo#",
  "#oooooo#",
  "#ooooooo#",
  "#oooooooo#",
  "#ooooooooo#",
  "#oooooo#####",
  "#ooo#oo#",
  "#oo# #oo#",
  "#o#  #oo#",
  "##    #oo#",
  "#     #oo#",
  "       #oo#",
  "        ##",
];
const PX = 2;
const cells = (ch: string) => {
  const out: [number, number][] = [];
  ARROW.forEach((row, y) => [...row].forEach((c, x) => c === ch && out.push([x, y])));
  return out;
};
const OUTLINE = cells("#");
const FILL = cells("o");

/** dots in the comet tail, and how tightly each one follows the one ahead */
const TRAIL = 14;
const FOLLOW = 0.42;

type Mode = "pixel" | "orb";

export function Cursor() {
  const chapter = useJourney((s) => s.chapter);
  const mode: Mode = chapter === 0 ? "pixel" : "orb";
  const modeRef = useRef<Mode>(mode);
  const shown = useRef(false);
  const arrow = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const orb = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLDivElement>(null);
  const fx = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  /** set when the hover look must be reapplied even though the target hasn't changed */
  const stale = useRef(false);
  const flipped = useRef(false);
  const [label, setLabel] = useState("");

  // a label that has only just rendered still needs to sit on the correct side of the pointer
  useEffect(() => {
    (tag.current?.firstElementChild as HTMLElement | null)?.style.setProperty("translate", flipped.current ? "-100% 0" : "0 0");
  }, [label, mode]);

  // crossfade between the two cursors when the visitor leaves (or returns to) the story
  useEffect(() => {
    modeRef.current = mode;
    stale.current = true;
    const pixel = mode === "pixel";
    const on = shown.current;
    // every visibility tween takes over from any still running, or a fade-out started a moment
    // earlier (on first load, say) would finish after the cursor was shown and hide it for good
    gsap.to(arrow.current, { autoAlpha: pixel && on ? 1 : 0, duration: 0.3, overwrite: "auto" });
    gsap.to([orb.current, trail.current], { autoAlpha: !pixel && on ? 1 : 0, duration: 0.35, overwrite: "auto" });
    if (pixel) gsap.to(tag.current, { autoAlpha: 0, duration: 0.2, overwrite: "auto" });
  }, [mode]);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MQ.fine} and ${MQ.motion}`, () => {
      const root = document.documentElement;
      root.classList.add("has-cursor");
      gsap.set(orb.current, { xPercent: -50, yPercent: -50 });

      // a modal <dialog> paints above every z-index, so the cursor re-enters the same top layer after each one opens
      const cursorLayer = layer.current!;
      const raise = () => {
        if (!cursorLayer.showPopover) return;
        if (cursorLayer.matches(":popover-open")) cursorLayer.hidePopover();
        cursorLayer.showPopover();
      };
      raise();
      const dialogs = new MutationObserver((changes) => {
        if (changes.some((c) => c.target instanceof HTMLDialogElement)) raise();
      });
      dialogs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });

      const ax = gsap.quickTo(arrow.current, "x", { duration: 0.08, ease: "power3.out" });
      const ay = gsap.quickTo(arrow.current, "y", { duration: 0.08, ease: "power3.out" });
      const tx = gsap.quickTo(tag.current, "x", { duration: 0.3, ease: "power3.out" });
      const ty = gsap.quickTo(tag.current, "y", { duration: 0.3, ease: "power3.out" });
      const ox = gsap.quickTo(orb.current, "x", { duration: 0.14, ease: "power3.out" });
      const oy = gsap.quickTo(orb.current, "y", { duration: 0.14, ease: "power3.out" });
      const icon = arrow.current!.firstElementChild as HTMLElement;
      const core = orb.current!.firstElementChild as HTMLElement;

      // at rest the orb breathes
      const pulse = gsap.to(core, { boxShadow: "0 0 26px 9px rgb(231 238 245 / 0.75)", duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: -1 });

      // the comet tail: each dot eases toward the one ahead, so the chain curves behind the orb
      const dots = Array.from(trail.current!.children) as HTMLElement[];
      const pts = dots.map(() => ({ x: -100, y: -100 }));
      const pointer = { x: -100, y: -100 };
      const tick = () => {
        if (modeRef.current !== "orb") return;
        pts.forEach((pt, i) => {
          const lead = i === 0 ? pointer : pts[i - 1];
          pt.x += (lead.x - pt.x) * FOLLOW;
          pt.y += (lead.y - pt.y) * FOLLOW;
          dots[i].style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) translate(-50%, -50%)`;
        });
      };
      gsap.ticker.add(tick);

      let current: Element | null = null;
      let currentText = "";
      const retarget = (under: Element | null) => {
        const target = under?.closest?.("[data-cursor], a, button, [role=button], input, textarea, select, label:has(input)") ?? null;
        const typing = !!target?.matches('textarea, input:not([type="checkbox"], [type="radio"], [type="submit"], [type="button"])');
        const text = typing ? "" : (target?.getAttribute("data-cursor") ?? "");
        if (target === current && text === currentText && !stale.current) return;
        stale.current = false;
        current = target;
        currentText = text;
        setLabel(text);
        if (modeRef.current === "pixel") {
          gsap.to(icon, { rotation: target ? -12 : 0, scale: target ? 1.12 : 1, duration: 0.35, ease: "back.out(3)", overwrite: "auto" });
          gsap.to(tag.current, { autoAlpha: text ? 1 : 0, scale: text ? 1 : 0.6, duration: 0.25, ease: "back.out(2.5)", overwrite: "auto" });
        } else {
          // swollen, the orb turns see-through so the link text stays readable underneath;
          // over a text field it steps aside for the native caret
          gsap.to(core, { scale: typing ? 0 : target ? 2.4 : 1, opacity: target && !typing ? 0.4 : 1, duration: 0.45, ease: "back.out(2.2)", overwrite: "auto" });
          gsap.to(trail.current, { opacity: typing ? 0 : target ? 0.35 : 1, duration: 0.3, overwrite: "auto" });
          gsap.to(tag.current, { autoAlpha: text ? 1 : 0, scale: text ? 1 : 0.7, duration: 0.25, ease: "back.out(2.5)", overwrite: "auto" });
        }
      };

      // the page scrolls and pins under a still pointer, so what's beneath it has to be re-read without a mouse move
      let frame = 0;
      const watch = () => {
        if (++frame % 6 || !shown.current) return;
        retarget(document.elementFromPoint(pointer.x, pointer.y));
      };
      gsap.ticker.add(watch);

      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        // show the cursor for this world, and bring it back if anything has hidden it since
        const visible = modeRef.current === "pixel" ? arrow.current! : orb.current!;
        if (!shown.current || (visible.style.visibility === "hidden" && !gsap.isTweening(visible))) {
          if (!shown.current) pts.forEach((pt) => Object.assign(pt, pointer));
          shown.current = true;
          gsap.to(modeRef.current === "pixel" ? arrow.current : [orb.current, trail.current], { autoAlpha: 1, duration: 0.15, overwrite: "auto" });
        }
        ax(e.clientX);
        ay(e.clientY);
        ox(e.clientX);
        oy(e.clientY);
        const flip = e.clientX > window.innerWidth - 180;
        flipped.current = flip;
        const pixelTag = tag.current!.firstElementChild as HTMLElement | null;
        pixelTag?.style.setProperty("translate", flip ? "-100% 0" : "0 0");
        tx(flip ? e.clientX - (modeRef.current === "orb" ? 28 : 12) : e.clientX + (modeRef.current === "orb" ? 28 : 30));
        ty(e.clientY + (modeRef.current === "orb" ? -10 : 4));
        retarget(e.target as Element);
      };

      const burst = (x: number, y: number) => {
        const host = fx.current!;
        if (modeRef.current === "pixel") {
          for (let i = 0; i < 10; i++) {
            const s = document.createElement("span");
            s.className = "absolute left-0 top-0 block size-[6px]";
            s.style.background = i % 3 === 0 ? "var(--accent-2)" : "#f3ead8";
            s.style.boxShadow = "0 0 0 1.5px #1a1410";
            host.appendChild(s);
            const a = (i / 10) * Math.PI * 2 + Math.random() * 0.35;
            const d = 26 + Math.random() * 18;
            gsap.set(s, { x: x - 3, y: y - 3 });
            gsap.to(s, { x: x - 3 + Math.cos(a) * d, y: y - 3 + Math.sin(a) * d, scale: 0.6, duration: 0.8, ease: "power3.out" });
            gsap.to(s, { opacity: 0, duration: 0.4, delay: 0.35, ease: "power1.in", onComplete: () => s.remove() });
          }
          return;
        }
        // orb: four-pointed sparkles fly out, spin and fade
        for (let i = 0; i < 9; i++) {
          const s = document.createElement("span");
          s.textContent = "✦";
          s.className = "absolute left-0 top-0 block leading-none";
          s.style.color = i % 3 === 0 ? "#ffffff" : "var(--accent-2)";
          s.style.fontSize = `${8 + Math.random() * 8}px`;
          s.style.textShadow = "0 0 8px rgb(231 238 245 / 0.9)";
          host.appendChild(s);
          const a = (i / 9) * Math.PI * 2 + Math.random() * 0.5;
          const d = 22 + Math.random() * 26;
          gsap.set(s, { x, y, xPercent: -50, yPercent: -50, scale: 0.3, rotation: 0 });
          gsap.to(s, { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, scale: 1, rotation: 160, duration: 0.7, ease: "power3.out" });
          gsap.to(s, { opacity: 0, duration: 0.35, delay: 0.35, ease: "power1.in", onComplete: () => s.remove() });
        }
      };

      const leave = () => {
        shown.current = false;
        stale.current = true;
        gsap.to([arrow.current, tag.current, orb.current, trail.current], { autoAlpha: 0, duration: 0.2, overwrite: "auto" });
      };
      // an embedded video swallows pointer events, so the cursor bows out rather than freezing at its edge
      const out = (e: PointerEvent) => {
        if ((e.relatedTarget as Element | null)?.tagName === "IFRAME") leave();
      };
      const down = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (modeRef.current === "pixel") gsap.to(icon, { scaleX: 0.86, scaleY: 0.8, duration: 0.08, ease: "power2.out" });
        else gsap.to(orb.current, { scale: 0.7, duration: 0.1, ease: "power2.out" });
        burst(e.clientX, e.clientY);
      };
      const up = () => {
        if (modeRef.current === "pixel") gsap.to(icon, { scaleX: current ? 1.12 : 1, scaleY: current ? 1.12 : 1, duration: 0.45, ease: "elastic.out(1.2, 0.4)" });
        else gsap.to(orb.current, { scale: 1, duration: 0.6, ease: "elastic.out(1.2, 0.4)" });
      };

      window.addEventListener("pointermove", move, { passive: true });
      root.addEventListener("pointerleave", leave);
      root.addEventListener("pointerout", out);
      window.addEventListener("pointerdown", down);
      window.addEventListener("pointerup", up);
      return () => {
        root.classList.remove("has-cursor");
        dialogs.disconnect();
        if (cursorLayer.matches(":popover-open")) cursorLayer.hidePopover();
        pulse.kill();
        gsap.ticker.remove(tick);
        gsap.ticker.remove(watch);
        window.removeEventListener("pointermove", move);
        root.removeEventListener("pointerleave", leave);
        root.removeEventListener("pointerout", out);
        window.removeEventListener("pointerdown", down);
        window.removeEventListener("pointerup", up);
      };
    });
    return () => mm.revert();
  });


  return (
    <div ref={layer} popover="manual" aria-hidden className="pointer-events-none fixed inset-0 z-[100] m-0 hidden size-full max-h-none max-w-none overflow-visible border-0 bg-transparent p-0 [@media(pointer:fine)]:block">
      <div ref={fx} className="absolute inset-0" />

      {/* comet tail and glowing orb for the portfolio */}
      <div ref={trail} className="invisible absolute inset-0">
        {Array.from({ length: TRAIL }, (_, i) => {
          const k = 1 - i / TRAIL;
          return (
            <span
              key={i}
              className="absolute left-0 top-0 block rounded-full bg-[var(--accent-2)] will-change-transform"
              style={{ width: 2 + k * 6, height: 2 + k * 6, opacity: 0.08 + k * 0.5, boxShadow: `0 0 ${4 + k * 8}px rgb(231 238 245 / ${0.2 + k * 0.4})` }}
            />
          );
        })}
      </div>
      <div ref={orb} className="invisible fixed left-0 top-0 will-change-transform">
        <div className="size-[14px] rounded-full bg-[radial-gradient(circle_at_40%_35%,#ffffff_0%,#e7eef5_30%,var(--accent-2)_70%)] shadow-[0_0_16px_5px_rgb(231_238_245/0.55)]" />
      </div>

      {/* label tag: pixel style in the story, a glowing pill on the portfolio */}
      <div ref={tag} className="invisible fixed left-0 top-0 origin-top-left">
        {label &&
          (mode === "pixel" ? (
            <span className="pixel block whitespace-nowrap border-2 border-[#1a1410] bg-[#f3ead8] px-2 pb-0.5 text-lg uppercase leading-none text-[#1a1410] shadow-[3px_3px_0_#1a1410]">
              {label}
            </span>
          ) : (
            <span className="hud block whitespace-nowrap rounded-full border border-[var(--accent-2)]/40 bg-[#0b0d10]/70 px-2.5 py-1 text-[0.6rem] leading-none text-[#e7eef5] shadow-[0_0_14px_rgb(231_238_245/0.35)] backdrop-blur-sm">{label}</span>
          ))}
      </div>

      {/* pixel arrow for the story */}
      <div ref={arrow} className="invisible fixed left-0 top-0 will-change-transform">
        <svg
          width={12 * PX}
          height={ARROW.length * PX}
          viewBox={`0 0 12 ${ARROW.length}`}
          shapeRendering="crispEdges"
          className="origin-top-left drop-shadow-[2px_3px_0_rgb(0_0_0/0.35)]"
        >
          {OUTLINE.map(([x, y]) => (
            <rect key={`o${x}-${y}`} x={x} y={y} width={1} height={1} fill="#1a1410" />
          ))}
          {FILL.map(([x, y]) => (
            <rect key={`f${x}-${y}`} x={x} y={y} width={1} height={1} fill="#f3ead8" />
          ))}
        </svg>
      </div>
    </div>
  );
}
