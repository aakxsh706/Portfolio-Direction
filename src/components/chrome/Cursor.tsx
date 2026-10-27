"use client";

import { useEffect, useRef, useState } from "react";
import { useJourney } from "@/lib/journey";
import { gsap, MQ, useGSAP } from "@/lib/motion";

/**
 * Two cursors for two worlds, on fine pointers only (touch devices and
 * reduced-motion visitors keep the native cursor):
 *  - during the story, a retro pixel-art arrow that tilts on hover, shows
 *    labels in a pixel tag, and throws square sparks on click;
 *  - on the portfolio, a minimal dot and a trailing ring that inverts what is
 *    under it. The ring breathes at rest, swells around links with the label
 *    inside, tightens on press and sends out a soft ripple.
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
  ARROW.forEach((row, y) =>
    [...row].forEach((c, x) => c === ch && out.push([x, y])),
  );
  return out;
};
const OUTLINE = cells("#");
const FILL = cells("o");

type Mode = "pixel" | "minimal";

export function Cursor() {
  const chapter = useJourney((s) => s.chapter);
  const mode: Mode = chapter === 0 ? "pixel" : "minimal";
  const modeRef = useRef<Mode>(mode);
  const shown = useRef(false);
  const arrow = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const fx = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");

  // crossfade between the two cursors when the visitor leaves (or returns to) the story
  useEffect(() => {
    modeRef.current = mode;
    const pixel = mode === "pixel";
    const on = shown.current;
    gsap.to(arrow.current, {
      autoAlpha: pixel && on ? 1 : 0,
      scale: pixel ? 1 : 0.6,
      duration: 0.35,
      ease: "power2.out",
    });
    gsap.to([dot.current, ring.current], {
      autoAlpha: !pixel && on ? 1 : 0,
      scale: pixel ? 0.4 : 1,
      duration: 0.45,
      ease: "back.out(2)",
    });
    if (pixel) gsap.to(tag.current, { autoAlpha: 0, duration: 0.2 });
  }, [mode]);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MQ.fine} and ${MQ.motion}`, () => {
      const root = document.documentElement;
      root.classList.add("has-cursor");
      gsap.set([arrow.current, tag.current, dot.current, ring.current], {
        xPercent: 0,
        yPercent: 0,
      });
      gsap.set([dot.current, ring.current], { xPercent: -50, yPercent: -50 });

      const ax = gsap.quickTo(arrow.current, "x", {
        duration: 0.08,
        ease: "power3.out",
      });
      const ay = gsap.quickTo(arrow.current, "y", {
        duration: 0.08,
        ease: "power3.out",
      });
      const tx = gsap.quickTo(tag.current, "x", {
        duration: 0.35,
        ease: "power3.out",
      });
      const ty = gsap.quickTo(tag.current, "y", {
        duration: 0.35,
        ease: "power3.out",
      });
      const dx = gsap.quickTo(dot.current, "x", {
        duration: 0.1,
        ease: "power3.out",
      });
      const dy = gsap.quickTo(dot.current, "y", {
        duration: 0.1,
        ease: "power3.out",
      });
      const rx = gsap.quickTo(ring.current, "x", {
        duration: 0.55,
        ease: "power3.out",
      });
      const ry = gsap.quickTo(ring.current, "y", {
        duration: 0.55,
        ease: "power3.out",
      });
      const icon = arrow.current!.firstElementChild as HTMLElement;
      const ringShape = ring.current!.firstElementChild as HTMLElement;

      // at rest the ring breathes
      const breathe = gsap.to(ringShape, {
        scale: 1.12,
        duration: 1.6,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        paused: true,
      });
      let idle = 0;
      const rest = () => {
        window.clearTimeout(idle);
        breathe.pause();
        idle = window.setTimeout(() => !current && breathe.play(), 900);
      };

      let current: Element | null = null;
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (!shown.current) {
          shown.current = true;
          gsap.set(
            modeRef.current === "pixel"
              ? arrow.current
              : [dot.current, ring.current],
            { autoAlpha: 1 },
          );
        }
        ax(e.clientX);
        ay(e.clientY);
        const flip = e.clientX > window.innerWidth - 180;
        tx(flip ? e.clientX - 12 : e.clientX + 30);
        ty(e.clientY + 4);
        (
          tag.current!.firstElementChild as HTMLElement | null
        )?.style.setProperty("translate", flip ? "-100% 0" : "0 0");
        dx(e.clientX);
        dy(e.clientY);
        rx(e.clientX);
        ry(e.clientY);
        rest();

        const target =
          (e.target as Element).closest?.(
            "[data-cursor], a, button, [role=button], input, textarea",
          ) ?? null;
        if (target === current) return;
        current = target;
        const typing = !!target?.matches("input, textarea");
        const text = typing ? "" : (target?.getAttribute("data-cursor") ?? "");
        setLabel(text);

        if (modeRef.current === "pixel") {
          gsap.to(icon, {
            rotation: target ? -12 : 0,
            scale: target ? 1.12 : 1,
            duration: 0.35,
            ease: "back.out(3)",
          });
          gsap.to(tag.current, {
            autoAlpha: text ? 1 : 0,
            scale: text ? 1 : 0.6,
            duration: 0.25,
            ease: "back.out(2.5)",
          });
        } else {
          // swell into a solid inverting disc around links; a slim caret over text fields
          breathe.pause();
          gsap.to(ringShape, {
            width: typing ? 3 : target ? (text ? 84 : 56) : 34,
            height: typing ? 26 : target ? (text ? 84 : 56) : 34,
            borderRadius: typing ? 2 : 999,
            backgroundColor:
              target && !typing
                ? "rgb(255 255 255 / 1)"
                : "rgb(255 255 255 / 0)",
            scale: 1,
            duration: 0.5,
            ease: "expo.out",
          });
          gsap.to(dot.current, {
            scale: target ? 0 : 1,
            duration: 0.3,
            ease: "power2.out",
          });
        }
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
            gsap.to(s, {
              x: x - 3 + Math.cos(a) * d,
              y: y - 3 + Math.sin(a) * d,
              scale: 0.6,
              duration: 0.8,
              ease: "power3.out",
            });
            gsap.to(s, {
              opacity: 0,
              duration: 0.4,
              delay: 0.35,
              ease: "power1.in",
              onComplete: () => s.remove(),
            });
          }
          return;
        }
        // minimal: one soft ripple
        const r = document.createElement("span");
        r.className =
          "absolute left-0 top-0 block size-10 rounded-full border border-white";
        host.appendChild(r);
        gsap.set(r, { x: x - 20, y: y - 20, scale: 0.4, opacity: 0.9 });
        gsap.to(r, {
          scale: 2.4,
          opacity: 0,
          duration: 0.7,
          ease: "power2.out",
          onComplete: () => r.remove(),
        });
      };

      const leave = () => {
        shown.current = false;
        gsap.to([arrow.current, tag.current, dot.current, ring.current], {
          autoAlpha: 0,
          duration: 0.2,
        });
      };
      const down = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (modeRef.current === "pixel")
          gsap.to(icon, {
            scaleX: 0.86,
            scaleY: 0.8,
            duration: 0.08,
            ease: "power2.out",
          });
        else
          gsap.to(ringShape, {
            scale: 0.8,
            duration: 0.15,
            ease: "power2.out",
          });
        burst(e.clientX, e.clientY);
      };
      const up = () => {
        if (modeRef.current === "pixel")
          gsap.to(icon, {
            scaleX: current ? 1.12 : 1,
            scaleY: current ? 1.12 : 1,
            duration: 0.45,
            ease: "elastic.out(1.2, 0.4)",
          });
        else
          gsap.to(ringShape, {
            scale: 1,
            duration: 0.6,
            ease: "elastic.out(1.1, 0.45)",
          });
      };

      window.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("pointerleave", leave);
      window.addEventListener("pointerdown", down);
      window.addEventListener("pointerup", up);
      return () => {
        root.classList.remove("has-cursor");
        window.clearTimeout(idle);
        breathe.kill();
        window.removeEventListener("pointermove", move);
        document.removeEventListener("pointerleave", leave);
        window.removeEventListener("pointerdown", down);
        window.removeEventListener("pointerup", up);
      };
    });
    return () => mm.revert();
  });

  return (
    <>
      {/* minimal cursor: its own top-level layer so the difference blend reaches the page beneath */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[100] hidden mix-blend-difference [@media(pointer:fine)]:block"
      >
        <div ref={fx} className="absolute inset-0" />
        <div
          ref={ring}
          className="invisible fixed left-0 top-0 grid place-items-center will-change-transform"
        >
          <div className="grid size-[34px] place-items-center rounded-full border border-white">
            <span
              className={`hud whitespace-nowrap text-black transition-opacity duration-300 ${mode === "minimal" && label ? "opacity-100" : "opacity-0"}`}
            >
              {label}
            </span>
          </div>
        </div>
        <div
          ref={dot}
          className="invisible fixed left-0 top-0 size-[6px] rounded-full bg-white will-change-transform"
        />
      </div>

      {/* pixel cursor for the story */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[101] hidden [@media(pointer:fine)]:block"
      >
        <div ref={tag} className="invisible fixed left-0 top-0 origin-top-left">
          {label && (
            <span className="pixel block whitespace-nowrap border-2 border-[#1a1410] bg-[#f3ead8] px-2 pb-0.5 text-lg uppercase leading-none text-[#1a1410] shadow-[3px_3px_0_#1a1410]">
              {label}
            </span>
          )}
        </div>
        <div
          ref={arrow}
          className="invisible fixed left-0 top-0 will-change-transform"
        >
          <svg
            width={12 * PX}
            height={ARROW.length * PX}
            viewBox={`0 0 12 ${ARROW.length}`}
            shapeRendering="crispEdges"
            className="origin-top-left drop-shadow-[2px_3px_0_rgb(0_0_0/0.35)]"
          >
            {OUTLINE.map(([x, y]) => (
              <rect
                key={`o${x}-${y}`}
                x={x}
                y={y}
                width={1}
                height={1}
                fill="#1a1410"
              />
            ))}
            {FILL.map(([x, y]) => (
              <rect
                key={`f${x}-${y}`}
                x={x}
                y={y}
                width={1}
                height={1}
                fill="#f3ead8"
              />
            ))}
          </svg>
        </div>
      </div>
    </>
  );
}
