"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import { gsap, MQ, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/motion";

/**
 * Artwork under a crimson print with a big number on it. A soft spotlight
 * follows the mouse and shows the real image underneath. On touch, the first
 * phones the light is also tied to scrolling: the image opens as it crosses the
 * middle of the screen and closes as it leaves. A tap on a closed print opens it;
 * a tap on an open one activates it. Keyboard focus reveals it too.
 */
export function RevealPrint({
  src,
  sizes,
  width,
  height,
  index,
  sweepDelay,
  label,
  cursor,
  numberClass,
  imageClass = "",
  className = "",
  onActivate,
  children,
}: {
  src: string;
  sizes: string;
  /** natural size; without it the image fills a parent that sets the shape */
  width?: number;
  height?: number;
  index: number;
  /** seconds to wait before the one-time demo pass of the light */
  sweepDelay: number;
  label: string;
  cursor: string;
  numberClass: string;
  imageClass?: string;
  className?: string;
  onActivate: (button: HTMLButtonElement) => void;
  /** shown over the real image, so the light reveals it too */
  children?: ReactNode;
}) {
  const root = useRef<HTMLButtonElement>(null);
  const print = useRef<HTMLSpanElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const light = useRef({ x: 0, y: 0, r: 0 });
  const pointerType = useRef("");
  const openBeforePress = useRef(false);
  /** a finger is in charge, so scrolling leaves the light alone */
  const manual = useRef(false);

  const render = useCallback(() => {
    const { x, y, r } = light.current;
    const mask = `radial-gradient(circle at ${x}px ${y}px, transparent ${r - 34}px, #000 ${r}px)`;
    if (print.current) {
      print.current.style.maskImage = mask;
      print.current.style.webkitMaskImage = mask;
    }
    if (ring.current) {
      ring.current.style.width = ring.current.style.height = `${r * 2}px`;
      ring.current.style.transform = `translate(${x - r}px, ${y - r}px)`;
      ring.current.style.opacity = r > 2 ? "1" : "0";
    }
  }, []);

  const local = (e: { clientX: number; clientY: number }) => {
    const box = root.current!.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  const steer = (to: { x: number; y: number }, duration = 0.45) => gsap.to(light.current, { ...to, duration: prefersReducedMotion() ? 0 : duration, ease: "power3.out", overwrite: "auto", onUpdate: render });
  const open = (r: number, duration = 0.7) => gsap.to(light.current, { r, duration: prefersReducedMotion() ? 0 : duration, ease: "expo.out", overwrite: "auto", onUpdate: render });
  const spot = () => Math.max(120, root.current!.offsetWidth * 0.32);
  const full = () => Math.hypot(root.current!.offsetWidth, root.current!.offsetHeight) + 40;
  const close = () => {
    manual.current = false;
    open(0, 0.6);
  };

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();

      // phones: scrolling opens the print through the middle of the screen
      mm.add(`${MQ.motion} and ${MQ.coarse}`, () => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 88%",
          end: "bottom 12%",
          onUpdate: ({ progress }) => {
            if (manual.current) return;
            const t = Math.min(1, Math.max(0, (0.5 - Math.abs(progress - 0.5)) / 0.28));
            Object.assign(light.current, { x: el.offsetWidth / 2, y: el.offsetHeight * (1 - progress), r: t * t * (3 - 2 * t) * full() });
            render();
          },
        });
      });

      // mouse: one pass of the light the first time it scrolls into view shows what the print does
      mm.add(`${MQ.motion} and ${MQ.fine}`, () => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        Object.assign(light.current, { x: -w * 0.2, y: h * 0.5, r: 0 });
        gsap
          .timeline({ delay: sweepDelay, scrollTrigger: { trigger: el, start: "top 70%", once: true }, onUpdate: render })
          .to(light.current, { r: spot(), duration: 0.5, ease: "power2.out" }, 0)
          .to(light.current, { x: w * 1.2, y: h * 0.42, duration: 1.8, ease: "sine.inOut" }, 0)
          .to(light.current, { r: 0, duration: 0.45, ease: "power2.in" }, 1.35);
      });
    },
    { scope: root },
  );

  // a tap elsewhere puts a touch-revealed print back
  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (manual.current && e.pointerType !== "mouse" && !root.current?.contains(e.target as Node)) close();
    };
    window.addEventListener("pointerdown", away, { passive: true });
    return () => window.removeEventListener("pointerdown", away);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- close only reads refs
  }, []);

  return (
    <button
      ref={root}
      type="button"
      data-cursor={cursor}
      aria-label={label}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        gsap.killTweensOf(light.current);
        Object.assign(light.current, local(e));
        open(spot());
      }}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") steer(local(e));
      }}
      onPointerLeave={(e) => e.pointerType === "mouse" && close()}
      onPointerDown={(e) => {
        pointerType.current = e.pointerType;
        // a finger may only be starting a scroll, so nothing happens until it is a real tap
        openBeforePress.current = light.current.r > full() * 0.8;
      }}
      onFocus={(e) => {
        if (!e.currentTarget.matches(":focus-visible")) return;
        Object.assign(light.current, { x: e.currentTarget.offsetWidth / 2, y: e.currentTarget.offsetHeight / 2 });
        open(full());
      }}
      onBlur={close}
      onClick={(e) => {
        // a tap on a closed print only reveals it
        if (pointerType.current !== "mouse" && pointerType.current !== "" && !openBeforePress.current) {
          manual.current = true;
          gsap.killTweensOf(light.current);
          Object.assign(light.current, local(e));
          open(full(), 0.9);
          return;
        }
        onActivate(e.currentTarget);
      }}
      className={`@container touch-pan-y overflow-hidden text-left ${className}`}
    >
      {/* the real image */}
      <span className={width ? "block" : "absolute inset-0 block"}>
        {width ? (
          <Image src={src} alt="" width={width} height={height} sizes={sizes} className={`block h-auto w-full ${imageClass}`} />
        ) : (
          <Image src={src} alt="" fill sizes={sizes} className={`object-cover ${imageClass}`} />
        )}
      </span>
      {children}

      {/* the print over it, cut open by the light */}
      <span ref={print} aria-hidden className="absolute inset-0 isolate block overflow-hidden bg-[#e7eef5]">
        <span className="absolute inset-0 block mix-blend-multiply">
          <Image src={src} alt="" fill sizes={sizes} className={`object-cover contrast-[1.25] grayscale ${imageClass}`} />
        </span>
        <span className="absolute inset-0 block bg-[#2a333d] mix-blend-lighten" />
        <span className="absolute inset-0 block opacity-25 mix-blend-multiply [background-image:radial-gradient(circle,#000_0.9px,transparent_1.1px)] [background-size:4px_4px]" />
        <span className="absolute inset-0 block bg-gradient-to-t from-black/70 via-transparent to-black/25" />
        <span className="hud absolute left-4 top-4 text-white/85">
          <span className="hidden [@media(pointer:fine)]:inline">Hover to reveal</span>
          <span className="[@media(pointer:fine)]:hidden">Scroll to reveal</span>
        </span>
        <span className={`display absolute bottom-2 left-4 block leading-[0.85] text-[#e7eef5] ${numberClass}`}>{String(index + 1).padStart(2, "0")}</span>
      </span>
      <span ref={ring} aria-hidden className="pointer-events-none absolute left-0 top-0 block rounded-full border border-[#e7eef5]/70 opacity-0" />
    </button>
  );
}
