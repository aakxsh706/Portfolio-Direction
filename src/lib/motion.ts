"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 1.2 });
}

/** One motion vocabulary for the whole site. */
export const EASE = {
  cine: "expo.inOut",
  out: "expo.out",
  soft: "power3.out",
  scrub: "none",
} as const;

/** Media conditions passed to gsap.matchMedia so every chapter branches the same way. */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  desktop: "(min-width: 1024px)",
  mobile: "(max-width: 1023px)",
  fine: "(pointer: fine)",
  coarse: "(pointer: coarse)",
} as const;

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia(MQ.reduce).matches;
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
