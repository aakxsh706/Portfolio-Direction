"use client";

import { useEffect } from "react";
import { useJourney } from "@/lib/journey";
import { sound } from "@/lib/sound";

/**
 * Site-wide sound glue: restores a saved preference, pops on hover, thocks on
 * press and clacks on release, and settles the ambient bed once the visitor is past the story.
 */
export function SoundFx() {
  const chapter = useJourney((s) => s.chapter);

  useEffect(() => sound.arm(), []);

  useEffect(() => {
    if (chapter > 0) sound.setScene("site");
  }, [chapter]);

  useEffect(() => {
    let current: Element | null = null;
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const t = (e.target as Element).closest?.("a, button, [role=button]") ?? null;
      if (t && t !== current) sound.tick();
      current = t;
    };
    // every press thocks; the release clacks
    const down = () => sound.click();
    const up = () => sound.release();
    window.addEventListener("pointerover", over, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    return () => {
      window.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  return null;
}
