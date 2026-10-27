"use client";

import { sound, useSoundEnabled } from "@/lib/sound";

/** Pill toggle with four equaliser bars that dance while sound is on. */
export function SoundToggle({ className = "" }: { className?: string }) {
  const on = useSoundEnabled();
  return (
    <button
      type="button"
      aria-pressed={on}
      data-cursor={on ? "Mute" : "Sound"}
      onClick={() => sound.setEnabled(!on)}
      className={`hud flex h-11 items-center gap-2.5 rounded-full border border-current/30 px-4 transition-colors duration-500 hover:border-current ${className}`}
    >
      <span aria-hidden className="flex h-3.5 items-end gap-[2px]">
        {[0.55, 1, 0.7, 0.85].map((h, i) => (
          <span
            key={i}
            className="block w-[2px] origin-bottom bg-current"
            style={{
              height: `${h * 100}%`,
              transform: on ? undefined : "scaleY(0.25)",
              animation: on ? `eq ${0.6 + i * 0.17}s ease-in-out ${i * -0.2}s infinite alternate` : "none",
            }}
          />
        ))}
      </span>
      <span>Sound</span>
      <span className="sr-only">{on ? "on" : "off"}</span>
    </button>
  );
}
