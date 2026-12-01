"use client";

import { useEffect, useRef, useState } from "react";
import { CHAPTERS, FRAGMENTS } from "@/lib/content";
import { journey, useJourney } from "@/lib/journey";
import { ScrollTrigger, useGSAP } from "@/lib/motion";

/**
 * Tracks which chapter is on screen (the nav reads it) and shows the hidden
 * bits counter once the story is over. Blends with whatever is behind it.
 */
export function Hud() {
  const root = useRef<HTMLDivElement>(null);
  const chapter = useJourney((s) => s.chapter);
  const fragments = useJourney((s) => s.fragments);
  const ready = useJourney((s) => s.ready);
  const prevFound = useRef<number | null>(null);
  const [note, setNote] = useState("");
  const [overFooter, setOverFooter] = useState(false);
  const shown = ready && chapter > 0 && !overFooter;

  useGSAP(
    () => {
      CHAPTERS.forEach((c, i) => {
        const el = document.getElementById(c.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && journey.setChapter(i),
        });
      });
    },
    { scope: root },
  );

  // announce newly found bits
  // hide the counter once the footer is on screen: the browser reports this directly, which stays
  // right however tall the footer is (a scroll trigger ending at "max" missed a short footer)
  useEffect(() => {
    const footer = document.querySelector("[data-footer]");
    if (!footer) return;
    const io = new IntersectionObserver(([entry]) => setOverFooter(entry.isIntersecting), { rootMargin: "0px 0px -10% 0px" });
    io.observe(footer);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (prevFound.current !== null && fragments.length > prevFound.current) {
      const latest = FRAGMENTS.find((f) => f.id === fragments[fragments.length - 1]);
      setNote(
        fragments.length === FRAGMENTS.length
          ? `All ${FRAGMENTS.length} bits found. Something changes in the contact form.`
          : `Bit found in ${latest?.where}. ${fragments.length} of ${FRAGMENTS.length}.`,
      );
    }
    prevFound.current = fragments.length;
  }, [fragments]);

  return (
    <div ref={root} className="pointer-events-none fixed inset-0 z-40">
      <div
        className={`absolute bottom-[clamp(1rem,2.4vw,1.75rem)] left-[clamp(1rem,4vw,3rem)] flex items-center gap-3 text-ink transition-opacity duration-700 ${
          shown ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="flex gap-1.5" aria-hidden>
          {FRAGMENTS.map((f) => (
            <span key={f.id} className={`block size-2 border border-current ${fragments.includes(f.id) ? "bg-current" : ""}`} />
          ))}
        </div>
        <span className="hud">
          <span className="sr-only">Hidden bits found: </span>
          {fragments.length}/{FRAGMENTS.length}
          <span className="hidden sm:inline"> bits</span>
        </span>
      </div>
      <span className="sr-only" aria-live="polite">
        {note}
      </span>
    </div>
  );
}
