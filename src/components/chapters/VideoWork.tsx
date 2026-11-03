"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Play } from "lucide-react";
import { chapterById, INSTAGRAM, VIDEOS, type VideoEdit } from "@/lib/content";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/motion";
import { sound } from "@/lib/sound";
import { DepthIntro, type DepthFloat } from "@/components/ui/DepthIntro";
import { Fragment } from "@/components/ui/Fragment";
import { RevealPrint } from "@/components/ui/RevealPrint";

const chapter = chapterById("video");

/** clips laid out on the editing timeline: track, start and length in % of the sequence */
const CLIPS: { track: 0 | 1 | 2; from: number; len: number; video: number }[] = [
  { track: 0, from: 8, len: 20, video: 1 },
  { track: 0, from: 62, len: 18, video: 2 },
  { track: 1, from: 0, len: 42, video: 0 },
  { track: 1, from: 43, len: 25, video: 2 },
  { track: 1, from: 69, len: 31, video: 1 },
  { track: 2, from: 0, len: 100, video: -1 },
];
const TRACKS = ["V2", "V1", "A1"];
/** audio waveform, rounded so server and browser render identical numbers */
const WAVE = Array.from({ length: 100 }, (_, k) => {
  const a = Math.round((Math.abs(Math.sin(k * 0.7) * Math.cos(k * 0.13)) * 8 + 1) * 100) / 100;
  return `M${k * 2},${10 - a}V${10 + a}`;
}).join("");

/** real frames from the edits, at each video's own shape: which video, and which of YouTube's stills */
const FRAMES: [number, string][] = [
  [0, "maxres1"],
  [1, "maxres1"],
  [2, "maxres1"],
  [0, "maxres2"],
  [1, "maxres3"],
  [2, "maxres2"],
  [0, "maxres3"],
  [2, "maxres3"],
];
const FLOATS: DepthFloat[] = FRAMES.map(([video, still]) => {
  const v = VIDEOS[video];
  return {
    key: `${v.id}-${still}`,
    wide: !v.vertical,
    node: (
      <div className="relative bg-black" style={{ aspectRatio: v.vertical ? 9 / 16 : 16 / 9 }}>
        <Image src={`https://i.ytimg.com/vi/${v.id}/${still}.jpg`} alt="" fill sizes="(min-width: 1024px) 40vw, 80vw" className={`object-cover ${v.vertical ? "" : "scale-[1.09]"}`} />
      </div>
    ),
  };
});

/** The YouTube player only loads (and starts) when the visitor presses play. */
function VideoCard({ v, index, playing, onPlay }: { v: VideoEdit; index: number; playing: boolean; onPlay: () => void }) {
  const ratio = v.vertical ? 9 / 16 : 16 / 9;
  return (
    <article data-video-card className={`grid min-w-0 content-start gap-4 lg:[flex:var(--r)_1_0] ${v.vertical ? "" : "col-span-2"}`} style={{ "--r": ratio } as React.CSSProperties}>
      <div className="relative overflow-hidden rounded-2xl border border-line bg-black" style={{ aspectRatio: ratio }}>
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1`}
            title={v.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <RevealPrint
            src={`https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg`}
            sizes={v.vertical ? "(min-width: 1024px) 20vw, 46vw" : "(min-width: 1024px) 60vw, 92vw"}
            index={index}
            sweepDelay={index * 0.25}
            label={`Play ${v.title}`}
            cursor="Play"
            numberClass={v.vertical ? "text-[42cqw]" : "text-[22cqw]"}
            imageClass={v.vertical ? "" : "scale-[1.09]"}
            className="absolute inset-0 block h-full w-full"
            onActivate={onPlay}
          >
            <span aria-hidden className="absolute inset-0 grid place-items-center">
              <span className="grid size-14 place-items-center rounded-full bg-black/45 text-white backdrop-blur-md">
                <Play size={20} fill="currentColor" />
              </span>
            </span>
          </RevealPrint>
        )}
      </div>
      <div className="grid gap-2 px-0.5">
        <p className="hud text-accent-ink">{v.tag}</p>
        <h3 className="subheading text-ink">{v.title}</h3>
        <p className="desc">{v.summary}</p>
      </div>
    </article>
  );
}

export function VideoWork() {
  const root = useRef<HTMLElement>(null);
  const timecode = useRef<HTMLSpanElement>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  // the site's music steps aside while a video plays
  useEffect(() => {
    sound.duck(playing !== null);
  }, [playing]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from("[data-clip]", { scaleX: 0, transformOrigin: "left center", duration: 0.9, stagger: 0.06, ease: "expo.out", scrollTrigger: { trigger: "[data-timeline]", start: "top 85%" } });
        gsap.utils.toArray<HTMLElement>("[data-video-card]").forEach((card, i) => {
          gsap.from(card, { y: 60, opacity: 0, duration: 1.1, delay: (i % 3) * 0.08, ease: "expo.out", scrollTrigger: { trigger: card, start: "top 92%" } });
        });
      });

      // leaving the section stops the video
      ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onToggle: (self) => !self.isActive && setPlaying(null) });

      // the playhead scrubs across the sequence as the timeline passes through the screen
      ScrollTrigger.create({
        trigger: "[data-timeline]",
        start: "top 85%",
        end: "bottom 25%",
        onUpdate: (self) => {
          gsap.set("[data-playhead]", { left: `${self.progress * 100}%` });
          const secs = Math.round(self.progress * 90);
          if (timecode.current) timecode.current.textContent = `00:0${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}:${String(Math.round(self.progress * 600) % 24).padStart(2, "0")}`;
        },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id={chapter.id} data-chapter={chapter.index} aria-labelledby="video-title" className="relative border-t border-line bg-stage">
      <DepthIntro label={`(${chapter.number}) ${chapter.title}`} titleId="video-title" lines={["Edits that keep", "people watching"]} aside="story · cuts · colour" target="[data-video-gallery]" floats={FLOATS} />

      <div data-video-gallery className="relative border-t border-line px-[clamp(1rem,4vw,3rem)] pb-[14svh] pt-[16svh]">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_40%_at_80%_10%,rgb(93_111_130/0.16)_0%,transparent_70%),radial-gradient(45%_40%_at_10%_60%,rgb(231_238_245/0.07)_0%,transparent_70%)]" />
        <p className="desc relative max-w-[60ch]">Cinematic, visually engaging edits that connect with audiences: storytelling, clean cuts, colour work and AI-powered video.</p>

        {/* the edits, at their real shapes: one widescreen, two vertical */}
        <div className="relative mt-[8svh] grid grid-cols-2 gap-6 lg:flex">
          {VIDEOS.map((v, i) => (
            <VideoCard key={v.id} v={v} index={i} playing={playing === v.id} onPlay={() => setPlaying(v.id)} />
          ))}
        </div>

        {/* the editing timeline: clips on tracks, a playhead scrubbed by scroll */}
        <div data-timeline className="relative mt-[8svh] overflow-hidden rounded-xl border border-line bg-surface/60 p-4 backdrop-blur-sm">
          <div className="mb-3 flex items-center justify-between">
            <span className="hud text-ink-2">Sequence · portfolio_cut_v3</span>
            <span ref={timecode} className="hud tabular-nums text-accent-ink">
              00:00:00:00
            </span>
          </div>
          <div className="relative grid gap-1.5 pl-10">
            {TRACKS.map((t, i) => (
              <div key={t} className="relative h-9 rounded-md bg-white/[0.03]">
                <span className="hud absolute -left-10 top-1/2 -translate-y-1/2 text-ink-2">{t}</span>
                {CLIPS.filter((c) => c.track === i).map((c) =>
                  c.video < 0 ? (
                    <div key={`a${c.from}`} data-clip className="absolute inset-y-1 overflow-hidden rounded bg-accent-2/15" style={{ left: `${c.from}%`, width: `${c.len}%` }}>
                      {/* a little waveform for the audio track */}
                      <svg viewBox="0 0 200 20" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
                        <path
                          d={WAVE}
                          stroke="var(--accent-2)"
                          strokeWidth="1"
                          opacity="0.8"
                        />
                      </svg>
                    </div>
                  ) : (
                    <div
                      key={`v${c.from}`}
                      data-clip
                      className="absolute inset-y-1 flex items-center overflow-hidden rounded px-2"
                      style={{ left: `${c.from}%`, width: `${c.len}%`, background: `hsl(${VIDEOS[c.video].hue} 18% 45% / 0.45)`, boxShadow: `inset 0 0 0 1px hsl(${VIDEOS[c.video].hue} 18% 65% / 0.7)` }}
                    >
                      <span className="truncate font-mono text-[0.62rem] text-white/85">{VIDEOS[c.video].title}</span>
                    </div>
                  ),
                )}
              </div>
            ))}
            {/* the playhead lives over the clip area only, so 0–100% spans the sequence */}
            <div aria-hidden className="pointer-events-none absolute -bottom-1 -top-1 left-10 right-0">
              <div data-playhead className="absolute inset-y-0 left-0 w-px bg-[#e7eef5] shadow-[0_0_8px_#e7eef5]">
                <span className="absolute -left-1.5 -top-1 block size-3 rotate-45 bg-[#e7eef5]" />
              </div>
            </div>
          </div>
          <Fragment id="ink" className="bottom-1 right-2" />
        </div>

        <a href={INSTAGRAM.href} target="_blank" rel="noreferrer" data-cursor="Open" className="hud mt-8 flex w-fit items-center gap-2 text-ink underline decoration-line underline-offset-4 transition-colors hover:text-accent-ink">
          More on Instagram {INSTAGRAM.handle} <ArrowUpRight aria-hidden size={13} />
        </a>
      </div>
    </section>
  );
}
