"use client";

import { useRef, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { scrollToTarget, useLenis } from "@/components/chrome/SmoothScroll";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/motion";

/** where the pieces sit around the title; the order staggers when each flies past */
const SPOTS = [
  { x: 8, y: 10, r: -8 },
  { x: 74, y: 8, r: 6 },
  { x: 82, y: 56, r: -5 },
  { x: 4, y: 60, r: 7 },
  { x: 40, y: 74, r: -3 },
  { x: 58, y: 16, r: 4 },
  { x: 22, y: 34, r: -6 },
  { x: 66, y: 40, r: 8 },
];

export type DepthFloat = { key: string; wide?: boolean; node: ReactNode };

/** A chapter opener: the title holds still while its work flies out of the dark and past the camera. */
export function DepthIntro({
  label,
  titleId,
  lines,
  aside,
  target,
  floats,
}: {
  label: string;
  titleId: string;
  lines: [string, string];
  aside: string;
  /** what "View all" scrolls to */
  target: string;
  floats: DepthFloat[];
}) {
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // the flying pieces only exist while the intro is on screen: off screen they'd still hold
        // GPU layers, and their huge 3D outlines forced everything after them into layers too
        const scene = root.current!.querySelector<HTMLElement>("[data-depth-scene]")!;
        const show = (on: boolean) => (scene.style.display = on ? "" : "none");
        const stream = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true, onToggle: (self) => show(self.isActive) },
        });
        show(ScrollTrigger.isInViewport(root.current!));
        gsap.utils.toArray<HTMLElement>("[data-depth-float]").forEach((el, i) => {
          const at = i * 0.14;
          stream
            .fromTo(el, { z: -1800 }, { z: 650, duration: 1, ease: "none" }, at)
            .fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: "none" }, at);
        });
        gsap.fromTo(
          "[data-depth-title]",
          { scale: 0.86, opacity: 0.2 },
          { scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative h-[200svh] overflow-x-clip bg-stage [contain:paint]">
      <div className="sticky top-0 grid h-svh w-full place-items-center overflow-hidden [perspective:900px]">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,color-mix(in_srgb,var(--accent)_30%,transparent)_0%,transparent_70%)]" />
        <div data-depth-scene aria-hidden className="absolute inset-0 [transform-style:preserve-3d]">
          {floats.map((f, i) => {
            const spot = SPOTS[i % SPOTS.length];
            return (
              <div
                key={f.key}
                data-depth-float
                // phones get five pieces and no blurred shadow: each piece is a moving 3D layer,
                // and big soft shadows on moving layers are what a phone's GPU struggles with
                className={`absolute overflow-hidden rounded-lg border border-white/10 will-change-transform lg:shadow-2xl lg:shadow-black/50 ${i >= 5 ? "max-lg:hidden" : ""} ${f.wide ? "w-[clamp(10rem,19vw,17rem)]" : "w-[clamp(7rem,13vw,12rem)]"}`}
                style={{ left: `${spot.x}%`, top: `${spot.y}%`, transform: `rotate(${spot.r}deg)` }}
              >
                {f.node}
              </div>
            );
          })}
        </div>
        <div data-depth-title className="relative grid justify-items-center gap-5 px-6 text-center">
          <p className="hud text-ink">{label}</p>
          <h2 id={titleId} className="heading text-ink">
            {lines[0]}
            <br />
            <span className="text-accent-2">{lines[1]}</span>
          </h2>
          <p className="hud text-ink-2">( {aside} )</p>
          <button
            type="button"
            onClick={() => scrollToTarget(lenis, target, 1.6)}
            className="hud mt-3 flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-bg transition-transform hover:-translate-y-0.5"
          >
            View all <ArrowRight aria-hidden size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
