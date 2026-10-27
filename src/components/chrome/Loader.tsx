"use client";

import { useRef, useState } from "react";
import { journey, READY_EVENT } from "@/lib/journey";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/motion";

const SEEN_KEY = "ochre:seen";
const GREETING = "good morning.";

/**
 * Wake-up screen. A sleeping pixel face breathes while the page loads (the
 * counter is tied to real readiness: fonts + window load); then it blinks
 * awake, says good morning, and the screen switches on like an old CRT, a
 * bright line that opens into the picture. Repeat visits in a session get a
 * shortened version.
 */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      let repeat = false;
      try {
        repeat = sessionStorage.getItem(SEEN_KEY) === "1";
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* ignore */
      }

      const announce = () => {
        journey.setReady();
        window.dispatchEvent(new Event(READY_EVENT));
      };

      if (prefersReducedMotion()) {
        gsap.to(root.current, { opacity: 0, duration: 0.3, delay: 0.2, onComplete: () => (announce(), setDone(true)) });
        return;
      }

      const q = gsap.utils.selector(root);
      const counterEl = q("[data-count]")[0] as HTMLElement;
      const statusEl = q("[data-status]")[0] as HTMLElement;
      const greetEl = q("[data-greet]")[0] as HTMLElement;
      const counter = { v: 0 };
      // asleep: eyes shut to thin lines (set here, so reduced motion shows them open)
      gsap.set(q("[data-eye]"), { scaleY: 0.12 });
      const render = () => (counterEl.textContent = String(Math.round(counter.v)).padStart(3, "0"));

      // asleep: breathing glow and drifting z's, independent of loading
      const breathe = gsap.to(q("[data-face]"), { scale: 1.035, duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
      const zs = q("[data-z]").map((z, i) =>
        gsap.fromTo(
          z,
          { x: 0, y: 0, opacity: 0, scale: 0.6 },
          { x: 26 + i * 8, y: -70 - i * 10, opacity: 1, scale: 1.1, duration: 2.4, ease: "sine.out", repeat: -1, delay: i * 0.8, keyframes: { opacity: [0, 1, 0] } },
        ),
      );

      const loaded = Promise.all([
        document.fonts?.ready ?? Promise.resolve(),
        document.readyState === "complete"
          ? Promise.resolve()
          : new Promise<void>((r) => window.addEventListener("load", () => r(), { once: true })),
      ]);

      const speed = repeat ? 0.4 : 1;
      const typed = { n: 0 };
      const tl = gsap.timeline({ defaults: { ease: "expo.inOut" } });
      tl.from(q("[data-face]"), { opacity: 0, scale: 0.8, duration: 0.9 * speed, ease: "expo.out" })
        .from(q("[data-meta]"), { opacity: 0, duration: 0.6 * speed }, 0.2)
        // a short nap even on fast connections, so the wake-up reads
        .to(counter, { v: 68, duration: 2.2 * speed, ease: "power2.inOut", onUpdate: render }, 0.1)
        .addPause("+=0", () => {
          // hold until the page is genuinely ready
          loaded.then(() => tl.resume());
        })
        .to(counter, { v: 100, duration: 0.5 * speed, ease: "power2.out", onUpdate: render })
        // waking: z's stop, eyes flutter then open, mouth smiles
        .add(() => {
          zs.forEach((z) => z.kill());
          gsap.to(q("[data-z]"), { opacity: 0, duration: 0.3 });
          breathe.kill();
          statusEl.textContent = "waking up";
        })
        .to(q("[data-eye]"), { scaleY: 0.35, duration: 0.18 * speed, ease: "power2.out" })
        .to(q("[data-eye]"), { scaleY: 0.08, duration: 0.12 * speed, ease: "power2.in" })
        .to(q("[data-eye]"), { scaleY: 1, duration: 0.35 * speed, ease: "back.out(3)" })
        .to(q("[data-mouth]"), { scaleX: 1.4, borderRadius: "0 0 999px 999px", height: 10, duration: 0.3 * speed, ease: "back.out(2)" }, "<")
        .to(q("[data-face]"), { scale: 1.06, duration: 0.2 * speed, ease: "power2.out", yoyo: true, repeat: 1 }, "<")
        .to(typed, {
          n: GREETING.length,
          duration: 0.7 * speed,
          ease: "none",
          onUpdate: () => (greetEl.textContent = GREETING.slice(0, Math.round(typed.n))),
          onComplete: () => (statusEl.textContent = "awake"),
        })
        .to({}, { duration: 0.35 * speed })
        // switch on: everything collapses into a bright line, the line opens into the picture
        .to(q("[data-content]"), { scaleY: 0.02, opacity: 0, duration: 0.35 * speed, ease: "power3.in" })
        .to(q("[data-meta]"), { opacity: 0, duration: 0.3 * speed }, "<")
        .fromTo(q("[data-line]"), { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.35 * speed, ease: "power3.out" }, "<0.15")
        .add(announce)
        .to(q("[data-panel=top]"), { yPercent: -100, duration: 0.9 * speed })
        .to(q("[data-panel=bottom]"), { yPercent: 100, duration: 0.9 * speed }, "<")
        .to(q("[data-line]"), { scaleY: 30, opacity: 0, duration: 0.6 * speed, ease: "power2.out" }, "<")
        .add(() => setDone(true));
    },
    { scope: root },
  );

  if (done) return null;

  return (
    <div ref={root} data-loader role="status" aria-label="Loading" className="fixed inset-0 z-[90]">
      <div data-panel="top" className="absolute inset-x-0 top-0 h-1/2 bg-black" />
      <div data-panel="bottom" className="absolute inset-x-0 bottom-0 h-1/2 bg-black" />

      <div data-content className="absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center gap-8">
          {/* the sleeping face */}
          <div className="relative">
            <div
              data-face
              className="relative grid size-[clamp(7rem,14vw,10rem)] place-items-center rounded-[22%] border-[3px] border-[#efe6d2] bg-[#0b1a33] shadow-[0_0_60px_10px_rgb(76_125_255/0.25)]"
            >
              <div className="flex gap-[clamp(1.2rem,2.6vw,1.9rem)]">
                {[0, 1].map((i) => (
                  <span key={i} data-eye className="block h-[clamp(1.1rem,2.2vw,1.6rem)] w-[clamp(0.8rem,1.6vw,1.15rem)] origin-center bg-[#8fc2ff]" />
                ))}
              </div>
              <span data-mouth className="absolute bottom-[24%] block h-[3px] w-[18%] bg-[#efe6d2]" />
              <span aria-hidden className="absolute -top-3 left-1/2 block h-3 w-[3px] -translate-x-1/2 bg-[#efe6d2]" />
              <span aria-hidden className="absolute -top-5 left-1/2 block size-2.5 -translate-x-1/2 rounded-full bg-[#4c7dff]" />
            </div>
            {["z", "z", "Z"].map((z, i) => (
              <span key={i} data-z aria-hidden className="pixel absolute -right-2 top-0 text-3xl text-[#8fc2ff] opacity-0">
                {z}
              </span>
            ))}
          </div>
          <p data-greet className="pixel h-8 text-3xl text-[#efe6d2]" aria-live="polite" />
        </div>
      </div>

      <div data-line className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 scale-x-0 bg-white opacity-0 shadow-[0_0_24px_4px_rgb(143_194_255/0.8)]" />

      <div data-meta className="hud absolute inset-x-[6vw] bottom-8 flex justify-between text-white/50">
        <span>
          System status · <span data-status className="text-white/80">asleep</span>
        </span>
        <span>
          Waking <span data-count>000</span>%
        </span>
      </div>
    </div>
  );
}
