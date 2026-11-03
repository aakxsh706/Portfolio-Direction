"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, BatteryMedium, Folder, Search, Settings, Volume2, Wifi } from "lucide-react";
import { SoundToggle } from "@/components/ui/SoundToggle";
import { CHAPTERS, STORY } from "@/lib/content";
import { useJourney } from "@/lib/journey";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/motion";
import { sound } from "@/lib/sound";
import { scrollToTarget, useLenis } from "@/components/chrome/SmoothScroll";
import { BEATS, type StoryControls } from "./StoryScene";

const StoryScene = dynamic(() => import("./StoryScene"), { ssr: false });

const chapter = CHAPTERS[0];
type Stage = "gate" | "boot" | "ready";

/** what happens where, as fractions of the story's scroll (3D beats live in StoryScene's BEATS) */
const T = {
  titles: [
    [0.022, 0.128],
    [0.188, 0.255],
  ],
  dipIn: BEATS.swap - 0.013,
  diveDip: BEATS.enter - 0.015,
  update: [0.37, 0.45],
  updateFill: [0.38, 0.44],
  inside: [
    [0.55, 0.63],
    [0.66, 0.74],
    [0.77, 0.85],
  ],
  card: 0.905,
  out: 0.95,
} as const;

const span = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));

/** one-shot sounds as the scroll crosses a beat going forward */
const CUES: [number, () => void][] = [
  [T.titles[0][0], () => sound.whoosh(0.8, true)],
  [BEATS.slideSwap, () => sound.pop()],
  [BEATS.powerOff, () => sound.powerOff()],
  [BEATS.swap, () => sound.startup()],
  [T.titles[1][0], () => sound.whoosh(0.8, true)],
  [BEATS.diveFrom, () => sound.whoosh(1.6, true)],
  [BEATS.enter, () => sound.flash()],
  [T.update[0], () => sound.pop()],
  [BEATS.worldFrom, () => sound.flash()],
  ...T.inside.map(([at]) => [at, () => sound.whoosh(0.7, true)] as [number, () => void]),
  [T.card, () => sound.whoosh(2, false)],
];

/** a system dialog; tone is its CSS background */
function Window({ path, tone, children, data }: { path: string; tone: string; children: React.ReactNode; data: string }) {
  return (
    <div
      data-os-window={data}
      className="invisible absolute w-[min(92vw,46rem)] overflow-hidden rounded-[1.75rem] border border-white/10 shadow-2xl shadow-black/50 backdrop-blur-xl"
      style={{ background: tone }}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <span className="font-mono text-[0.8rem] text-white/70">{path}</span>
        <span className="flex gap-2" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-3 rounded-full bg-white/60" />
          ))}
        </span>
      </div>
      <div className="grid justify-items-center gap-6 px-[clamp(1.25rem,4vw,3.5rem)] py-[clamp(1.75rem,4vw,3rem)] text-center">{children}</div>
    </div>
  );
}

/**
 * The opening film. A cable to plug into an old monitor; it switches on and
 * the camera pulls back into a lamp-lit room. Years pass in a cut: the CRT
 * switches off and the same desk is a modern night set. The camera enters
 * the new monitor: an update dialog, then a flash and a flight through
 * the digital world behind the desktop, ending on the title card.
 */
export function Story() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const controls = useRef<StoryControls | null>(null);
  const percent = useRef<HTMLSpanElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const lenis = useLenis();
  const loaded = useJourney((s) => s.ready);
  const [stage, setStage] = useState<Stage>("gate");
  const [failed, setFailed] = useState(false);
  const [startReady, setStartReady] = useState(false);
  const current = startReady ? "ready" : stage;
  const stageRef = useRef<Stage>("gate");
  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  // reloading mid-page, or reduced motion: no gate, the film is already awake
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- depends on the client's scroll position
    if (window.scrollY > 40 || window.matchMedia(MQ.reduce).matches) setStartReady(true);
  }, []);

  const onConnected = useCallback(() => setStage("boot"), []);
  const onBooted = useCallback(() => setStage("ready"), []);
  const onFail = useCallback(() => setFailed(true), []);

  // hold the page still until the monitor is on (or the visitor skips)
  const locked = loaded && current !== "ready" && !failed;
  useEffect(() => {
    if (!lenis) return;
    if (locked) lenis.stop();
    else lenis.start();
  }, [lenis, locked]);

  const skip = useCallback(() => {
    controls.current?.skip();
    setStage("ready");
    lenis?.start();
    requestAnimationFrame(() => scrollToTarget(lenis, "#about", 1.6));
  }, [lenis]);

  // Enter connects the cable while the gate is up
  useEffect(() => {
    if (current !== "gate" || !loaded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" && document.activeElement === document.body) controls.current?.connect();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, loaded]);

  // the taskbar clock
  useEffect(() => {
    const tick = () => {
      if (clock.current) clock.current.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" }).format(new Date());
    };
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  useGSAP(
    () => {
      let lastP = 0;
      let lastTick = 0;
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const p = self.progress;
          progress.current = p;
          // arriving here by menu or anchor counts as skipping the gate
          if (p > 0.02 && stageRef.current !== "ready") {
            controls.current?.skip();
            setStage("ready");
          }
          // sounds: beats crossed going forward, the ambient bed for where we are
          CUES.forEach(([at, cue]) => lastP < at && p >= at && cue());
          sound.setScene(p >= 0.95 ? "site" : p >= BEATS.worldFrom ? "world" : p >= BEATS.enter ? "os" : p >= BEATS.swap ? "night" : "room");
          // the install percentage, with a tick every tenth
          const fill = span(p, T.updateFill[0], T.updateFill[1]);
          if (percent.current) percent.current.textContent = `${String(Math.round(fill * 100)).padStart(3, "0")}%`;
          const tenth = Math.floor(fill * 10);
          if (tenth !== lastTick && p > lastP && fill > 0 && fill < 1) sound.progress();
          lastTick = tenth;
          lastP = p;
        },
      });

      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.set("[data-story-title-line], [data-story-title], [data-cap]", { autoAlpha: 0, y: 18 });
        gsap.set("[data-os-window]", { autoAlpha: 0, scale: 0.94, y: 24 });
        gsap.set("[data-os-bar]", { yPercent: 120 });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
        });
        const show = (sel: string, [a, b]: readonly [number, number], vars: gsap.TweenVars = { y: 0 }) => {
          tl.to(sel, { autoAlpha: 1, scale: 1, duration: 0.02, ease: "power3.out", ...vars }, a);
          tl.to(sel, { autoAlpha: 0, scale: 0.97, y: -16, duration: 0.015, ease: "power2.in" }, b - 0.015);
        };
        T.titles.forEach((w, i) => show(`[data-story-title-line="${i}"]`, w));
        // the cut through time: darkness as the CRT dies, then the night set
        tl.to("[data-story-dip]", { opacity: 1, duration: 0.017, ease: "power2.in" }, T.dipIn)
          .to("[data-story-grade]", { opacity: 0, duration: 0.001 }, BEATS.swap)
          .to("[data-story-dip]", { opacity: 0, duration: 0.025, ease: "power2.out" }, BEATS.swap + 0.003)
          // into the monitor
          .to("[data-story-dip]", { opacity: 1, duration: 0.02, ease: "power2.in" }, T.diveDip)
          .set("[data-os]", { autoAlpha: 1 }, BEATS.enter)
          .to("[data-story-dip]", { opacity: 0, duration: 0.02, ease: "power2.out" }, BEATS.enter)
          .to("[data-os-bar]", { yPercent: 0, duration: 0.02, ease: "power3.out" }, BEATS.enter + 0.01);
        show('[data-os-window="update"]', T.update);
        tl.fromTo("[data-os-fill='update']", { scaleX: 0 }, { scaleX: 1, duration: T.updateFill[1] - T.updateFill[0] }, T.updateFill[0]);
        tl.to("[data-os-bar]", { yPercent: 120, duration: 0.02, ease: "power2.in" }, T.update[1])
          // the desktop dissolves in a flash and the flight through the digital world begins
          .to("[data-story-flash]", { opacity: 1, duration: 0.015, ease: "power2.in" }, BEATS.worldFrom - 0.015)
          .set("[data-os]", { autoAlpha: 0 }, BEATS.worldFrom)
          .to("[data-story-flash]", { opacity: 0, duration: 0.03, ease: "power2.out" }, BEATS.worldFrom);
        T.inside.forEach((w, i) => show(`[data-cap="inside-${i}"]`, w));
        tl.to("[data-story-title]", { autoAlpha: 1, y: 0, duration: 0.03, ease: "power2.out" }, T.card)
          .to("[data-story-out]", { opacity: 1, duration: 0.04, ease: "power1.in" }, T.out)
          .to("[data-story-title]", { autoAlpha: 0, duration: 0.02 }, 0.975)
          .to({}, { duration: 0.001 }, 1);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const { update } = STORY.os;

  return (
    <section
      ref={root}
      id={chapter.id}
      data-chapter={chapter.index}
      aria-label="The story: an animated introduction"
      className="relative h-[1050svh] bg-black text-white motion-reduce:h-svh"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        {failed ? (
          <div className="absolute inset-0 grid place-items-center bg-[#0c0705]">
            <p className="pixel text-center text-5xl text-[#efe6d2]">HELLO, WORLD.</p>
          </div>
        ) : (
          <StoryScene
            progress={progress}
            startReady={startReady}
            controlsRef={controls}
            onConnected={onConnected}
            onBooted={onBooted}
            onFail={onFail}
          />
        )}

        {/* lens vignette, warm grade over the old room */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_120%_90%_at_50%_50%,transparent_55%,rgb(0_0_0/0.6)_100%)]" />
        <div data-story-grade aria-hidden className="pointer-events-none absolute inset-0 bg-[#9a6230] opacity-30 mix-blend-soft-light" />

        {/* titles above the monitor */}
        <div className="pointer-events-none absolute inset-x-0 top-[11svh] flex justify-center px-6 text-center">
          {STORY.titles.map((t, i) => (
            <div key={t.text} data-story-title-line={i} className="invisible absolute grid justify-items-center gap-1 motion-reduce:hidden">
              <p className="text-[clamp(0.95rem,1.6vw,1.45rem)] uppercase tracking-[0.04em] text-white/90">{t.kicker}</p>
              <p className="display text-[clamp(3rem,7vw,6.5rem)] leading-[0.9] text-[#eef3ff]">{t.text}</p>
            </div>
          ))}
        </div>

        {/* the desktop inside the monitor: dialogs and a taskbar over the full-screen wallpaper */}
        <div data-os className="invisible absolute inset-0">
          <div className="absolute inset-0 grid place-items-center px-4 pb-[12svh] pt-[8svh]">
            <Window data="update" path={update.path} tone="rgb(14 26 70 / 0.72)">
              <p className="text-[clamp(1.05rem,1.8vw,1.5rem)] text-white/75">
                {update.label} <span className="font-mono text-white">{update.file}</span>
              </p>
              <span ref={percent} className="display text-[clamp(4rem,10vw,8rem)] leading-none text-[#dce6ff]">
                000%
              </span>
              <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
                <div data-os-fill="update" className="h-full origin-left scale-x-0 rounded-full bg-[#5b8cff]" />
              </div>
            </Window>

          </div>

          {/* three columns, so the centred apps and the status tray can never overlap */}
          <div data-os-bar className="absolute inset-x-0 bottom-[7svh] grid h-14 grid-cols-[1fr_auto_1fr] items-center gap-4 border-t border-white/10 bg-[#0a0f24]/75 px-4 backdrop-blur-xl sm:px-6">
            <span aria-hidden />
            <div className="flex items-center gap-5 text-white/90 sm:gap-6" aria-hidden>
              <span className="display text-xl leading-[0.8]">
                AA
                <br />
                os
              </span>
              <Search size={22} strokeWidth={1.8} />
              <Folder size={22} strokeWidth={1.8} className="text-[#f2c14e]" />
              <Settings size={22} strokeWidth={1.8} />
            </div>
            <div className="flex items-center justify-end gap-4 text-white/80" aria-hidden>
              <Wifi size={18} className="hidden md:block" />
              <Volume2 size={18} className="hidden md:block" />
              <BatteryMedium size={18} className="hidden md:block" />
              <span ref={clock} className="font-mono text-sm">
                --:--
              </span>
            </div>
          </div>
        </div>

        {/* captions over the digital world: a bubble tag, then the line */}
        <div className="pointer-events-none absolute inset-0 grid place-items-center px-6">
          {STORY.inside.map((c, i) => (
            <div key={c.text} data-cap={`inside-${i}`} className="invisible relative isolate col-start-1 row-start-1 grid w-full justify-items-center gap-3 text-center motion-reduce:hidden">
              {/* the bright core sits behind the line, so a soft shadow keeps it readable */}
              <span aria-hidden className="absolute left-1/2 top-1/2 -z-10 h-[220%] w-[min(92vw,72rem)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgb(11_13_16/0.82)_35%,transparent)]" />
              <span className="relative rounded-full bg-[#e7eef5] px-4 py-1.5 text-[0.95rem] font-medium text-[#0b0d10]">
                {c.tag}
                <span aria-hidden className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 bg-[#e7eef5]" />
              </span>
              <p className="display text-balance text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.9] text-[#f3ead8]">{c.text}</p>
            </div>
          ))}
        </div>

        {/* letterbox */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[7svh] bg-black" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[7svh] min-h-14 bg-black" />

        {/* the bottom bar: sound and skip */}
        <div className="absolute inset-x-0 bottom-0 z-10 flex h-[7svh] min-h-14 items-center justify-between gap-4 px-[clamp(1rem,4vw,3rem)]">
          <SoundToggle className="h-9 text-white" />
          {/* the monitor says what to do; this keeps the keyboard path for screen-reader and keyboard users */}
          {current === "gate" && loaded && (
            <button
              type="button"
              onClick={() => controls.current?.connect()}
              className="hud sr-only rounded-full border border-white/25 px-3 py-1.5 text-white/80 focus:not-sr-only"
            >
              Connect the cable
            </button>
          )}
          <button
            type="button"
            onClick={skip}
            className="hud flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-white/80 transition-colors hover:border-white hover:text-white"
          >
            Skip the story <ArrowDown aria-hidden size={14} strokeWidth={1.5} />
          </button>
        </div>

        {/* cuts: darkness between eras, and on entering the screen */}
        <div data-story-dip aria-hidden className="pointer-events-none absolute inset-0 bg-black opacity-0" />
        <div data-story-flash aria-hidden className="pointer-events-none absolute inset-0 bg-[#e7eef5] opacity-0" />

        {/* closing title card, then fade to the page */}
        <div data-story-title className="pointer-events-none invisible absolute inset-0 grid place-content-center gap-5 text-center">
          {/* quiets the bright core behind the name so the type stays readable */}
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_75%_70%_at_50%_50%,rgb(11_13_16/0.92)_0%,rgb(11_13_16/0.72)_60%,rgb(11_13_16/0.45)_100%)]" />
          <p className="hud relative text-white">{STORY.card.kicker}</p>
          <h1 className="display relative text-[clamp(4rem,14vw,14rem)] leading-[0.85] text-white">{STORY.card.name}</h1>
          <p className="hud relative text-white">{STORY.card.sub}</p>
        </div>
        <div data-story-out aria-hidden className="pointer-events-none absolute inset-0 bg-bg opacity-0" />
      </div>
    </section>
  );
}
