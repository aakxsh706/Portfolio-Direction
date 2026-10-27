"use client";

import { useRef } from "react";
import { FRAGMENTS, type FragmentId } from "@/lib/content";
import { journey, useJourney } from "@/lib/journey";
import { gsap, prefersReducedMotion } from "@/lib/motion";

/**
 * A small discoverable bit hidden in the scenery. Collecting it updates
 * the HUD counter; finding all five unlocks a note in the final chapter.
 */
export function Fragment({ id, className = "" }: { id: FragmentId; className?: string }) {
  const found = useJourney((s) => s.fragments.includes(id));
  const ref = useRef<HTMLButtonElement>(null);
  const meta = FRAGMENTS.find((f) => f.id === id)!;

  return (
    <button
      ref={ref}
      type="button"
      data-cursor={found ? "Found" : "Collect"}
      aria-pressed={found}
      aria-label={found ? `Bit found: ${meta.hint}` : `Hidden bit: ${meta.hint}. Collect it`}
      onClick={() => {
        if (!journey.collect(id) || !ref.current || prefersReducedMotion()) return;
        gsap.fromTo(
          ref.current.querySelector("[data-glyph]"),
          { scale: 1.9, rotate: 0 },
          { scale: 1, rotate: 180, duration: 1.4, ease: "expo.out" },
        );
      }}
      className={`group pointer-events-auto absolute z-10 grid size-10 place-items-center rounded-full ${className}`}
    >
      <span
        aria-hidden
        className={`absolute inset-0 rounded-full border transition-all duration-700 ${
          found ? "scale-100 border-accent opacity-60" : "scale-50 border-transparent opacity-0 group-hover:scale-100 group-hover:border-accent group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
        }`}
      />
      <span
        data-glyph
        aria-hidden
        className={`block size-2.5 border transition-colors duration-500 ${
          found ? "border-accent bg-accent" : "border-accent/80 bg-transparent group-hover:bg-accent/40"
        }`}
      />
      {!found && (
        <span aria-hidden className="absolute size-2.5 animate-ping border border-accent/50 [animation-duration:3s]" />
      )}
    </button>
  );
}
