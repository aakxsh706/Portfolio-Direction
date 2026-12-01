"use client";

import Lenis from "lenis";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { READY_EVENT } from "@/lib/journey";
import { gsap, ScrollTrigger } from "@/lib/motion";

const LenisContext = createContext<Lenis | null>(null);

export function useLenis() {
  return useContext(LenisContext);
}

/** Scrolls to an element or y-offset through Lenis when available. */
export function scrollToTarget(lenis: Lenis | null, target: string | number | HTMLElement, duration = 1.8) {
  if (lenis) {
    // a link has to work while the story holds the page still; starting Lenis later would cancel this scroll
    lenis.start();
    lenis.scrollTo(target, { duration, easing: (t) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (typeof el === "number") window.scrollTo({ top: el });
  else (el as HTMLElement | null)?.scrollIntoView();
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const instance = new Lenis({
      // closer to the hand: smooth, but the page doesn't trail behind the wheel
      lerp: 0.13,
      wheelMultiplier: 1,
      autoRaf: false,
      anchors: true,
      // touch devices keep native momentum; only wheel/trackpad is smoothed
      syncTouch: false,
    });

    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the instance only exists on the client
    setLenis(instance);

    // layout settles once fonts swap in and the loader lifts: re-measure every trigger
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener(READY_EVENT, refresh);

    return () => {
      window.removeEventListener(READY_EVENT, refresh);
      gsap.ticker.remove(tick);
      instance.destroy();
      setLenis(null);
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
