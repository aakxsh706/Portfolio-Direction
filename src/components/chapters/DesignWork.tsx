"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { useLenis } from "@/components/chrome/SmoothScroll";
import { chapterById, DESIGN_WORK, FRESH_BASKET, MAUX_INDIA, type DesignCategory, type DesignPiece } from "@/lib/content";
import { gsap, MQ, prefersReducedMotion, useGSAP } from "@/lib/motion";
import { DepthIntro, type DepthFloat } from "@/components/ui/DepthIntro";
import { Fragment } from "@/components/ui/Fragment";
import { RevealPrint } from "@/components/ui/RevealPrint";

const chapter = chapterById("design");
const FILTERS: ("All" | DesignCategory)[] = ["All", "Poster", "Advertisement"];

/** the real work scattered through depth around the design title */
const FLOATS: DepthFloat[] = [...DESIGN_WORK.map((p) => ({ src: p.image, width: p.width, height: p.height })), MAUX_INDIA.cover, MAUX_INDIA.system, FRESH_BASKET.screens, FRESH_BASKET.flow].map((art) => ({
  key: art.src,
  // they pass close to the camera, so they load larger than they start
  node: (
    // graded into the site's slate: shadows fall to the background, highlights rise to the ink
    <div className="relative isolate bg-ink max-lg:bg-bg">
      <Image src={art.src} alt="" width={art.width} height={art.height} sizes="(min-width: 1024px) 30vw, 60vw" className="block h-auto w-full contrast-[1.1] grayscale max-lg:opacity-70 lg:mix-blend-multiply" />
      {/* the slate grade blends three layers; phones get a plain grey version instead */}
      <div className="absolute inset-0 bg-accent opacity-45 mix-blend-color max-lg:hidden" />
      <div className="absolute inset-0 bg-bg mix-blend-lighten max-lg:hidden" />
    </div>
  ),
}));

type Opened = { piece: DesignPiece; tile: HTMLElement; frame: HTMLElement };

/**
 * A piece at full size: the artwork lifts out of its place in the gallery, grows
 * to fill the screen as the room dims, and flies back on close. Not a native
 * <dialog>: the top layer would hide the custom cursor.
 */
function Lightbox({ opened, onClosed }: { opened: Opened; onClosed: () => void }) {
  const { piece, tile, frame: source } = opened;
  const lenis = useLenis();
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const onClosedRef = useRef(onClosed);
  const [thumb] = useState(() => source.querySelector("img")?.currentSrc ?? "");

  // the transform that puts the full-size artwork exactly over its gallery tile
  const flight = useCallback(() => {
    const from = source.getBoundingClientRect();
    const to = art.current!.getBoundingClientRect();
    const scale = gsap.getProperty(art.current, "scaleX") as number;
    const x = gsap.getProperty(art.current, "x") as number;
    const y = gsap.getProperty(art.current, "y") as number;
    const width = to.width / scale;
    return { x: from.left - (to.left - x), y: from.top - (to.top - y), scale: from.width / width };
  }, [source]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const done = () => {
      gsap.set(tile, { visibility: "visible" });
      onClosedRef.current();
    };
    if (prefersReducedMotion()) return done();
    gsap
      .timeline({ onComplete: done })
      .to("[data-lb-caption] > *", { opacity: 0, y: 12, duration: 0.2, ease: "power2.in" }, 0)
      .to(art.current, { ...flight(), rotate: 0, borderRadius: 16, duration: 0.7, ease: "expo.inOut" }, 0)
      .to("[data-lb-dim]", { opacity: 0, duration: 0.55, ease: "power2.inOut" }, 0.1);
  }, [flight, tile]);

  // fit the artwork to the stage, keeping its shape
  const fit = useCallback(() => {
    const box = stage.current!.getBoundingClientRect();
    const k = Math.min(box.width / piece.width, box.height / piece.height);
    const width = piece.width * k;
    const height = piece.height * k;
    gsap.set(art.current, { width, height, left: (box.width - width) / 2, top: (box.height - height) / 2 });
  }, [piece]);

  useLayoutEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    fit();
    lenis?.stop();
    gsap.set(tile, { visibility: "hidden" });
    closeButton.current?.focus({ preventScroll: true });

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return;
      gsap
        .timeline()
        .from("[data-lb-dim]", { opacity: 0, duration: 0.6, ease: "power2.out" }, 0)
        .from(art.current, { ...flight(), rotate: -3, borderRadius: 16, duration: 0.95, ease: "expo.inOut" }, 0)
        .fromTo(art.current, { boxShadow: "0 0 0 rgb(0 0 0 / 0)" }, { boxShadow: "0 40px 120px rgb(0 0 0 / 0.75)", duration: 0.7, ease: "power2.out" }, 0.3)
        .from("[data-lb-caption] > *", { opacity: 0, y: 18, duration: 0.7, stagger: 0.08, ease: "expo.out" }, 0.65);
    }, root);

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", fit);
    return () => {
      ctx.revert();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", fit);
      gsap.set(tile, { visibility: "visible" });
      lenis?.start();
      opener?.focus({ preventScroll: true });
    };
  }, [close, fit, flight, lenis, tile]);

  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label={`${piece.title}, ${piece.client}`} onClick={close} className="fixed inset-0 z-[95] grid grid-rows-[1fr_auto] gap-4 p-[clamp(1rem,3vw,2.5rem)]">
      <div data-lb-dim aria-hidden className="absolute inset-0 bg-black/90 backdrop-blur-md" />
      <div ref={stage} className="relative min-h-0">
        {/* the gallery's copy shows underneath, so nothing flashes while the large one loads */}
        <div ref={art} className="absolute origin-top-left overflow-hidden will-change-transform" style={{ backgroundImage: `url("${thumb}")`, backgroundSize: "100% 100%" }}>
          <Image src={piece.image} alt={`${piece.title}, ${piece.client}`} fill sizes="90vw" priority className="object-cover" />
        </div>
      </div>
      <div data-lb-caption className="relative flex items-center justify-between gap-4">
        <p>
          <span className="subheading block text-white">{piece.title}</span>
          <span className="hud mt-2 block text-white/70">{piece.client}</span>
        </p>
        <button ref={closeButton} type="button" data-cursor="Close" className="hud flex h-11 shrink-0 items-center gap-3 rounded-full border border-white/30 pl-4 pr-3 text-white transition-colors hover:border-white">
          Close <X aria-hidden size={18} strokeWidth={1.4} />
        </button>
      </div>
    </div>
  );
}

export function DesignWork() {
  const root = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [opened, setOpened] = useState<Opened | null>(null);
  const closeLightbox = useCallback(() => setOpened(null), []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>("[data-design-tile]").forEach((tile, i) => {
          // opacity belongs to the filter below; the reveal only moves and scales
          gsap.from(tile, { y: 70, scale: 0.96, duration: 1.2, delay: (i % 3) * 0.08, ease: "expo.out", scrollTrigger: { trigger: tile, start: "top 92%" } });
        });
        gsap.utils.toArray<HTMLElement>("[data-maux-reveal]").forEach((el, i) => {
          gsap.from(el, { y: 60, opacity: 0, duration: 1.2, delay: (i % 3) * 0.06, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%" } });
        });
        gsap.utils.toArray<HTMLElement>("[data-fb-reveal]").forEach((el, i) => {
          gsap.from(el, { y: 60, opacity: 0, duration: 1.2, delay: i * 0.06, ease: "expo.out", scrollTrigger: { trigger: "[data-fresh-basket]", start: "top 75%" } });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // filtering dims the rest instead of reflowing, so nothing jumps
  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-design-tile]").forEach((tile) => {
        const on = filter === "All" || tile.dataset.category === filter;
        gsap.to(tile, { opacity: on ? 1 : 0.15, filter: on ? "grayscale(0)" : "grayscale(1)", duration: 0.5, ease: "power2.out" });
      });
    },
    { scope: root, dependencies: [filter] },
  );

  return (
    <section ref={root} id={chapter.id} data-chapter={chapter.index} aria-labelledby="design-title" className="relative border-t border-line bg-bg-2">
      <DepthIntro label={`(${chapter.number}) ${chapter.title}`} titleId="design-title" lines={["Design that", "gets noticed"]} aside="posters · ads · branding · UI/UX" target="[data-design-gallery]" floats={FLOATS} />

      <div data-design-gallery className="border-t border-line px-[clamp(1rem,4vw,3rem)] pb-[12svh] pt-[16svh]">
        <p className="desc max-w-[60ch]">Clean, purposeful visual work: UI/UX, branding, posters and layouts, using Figma, Canva, Affinity Designer and Adobe Photoshop.</p>

        <div role="group" aria-label="Filter designs" className="mt-12 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`hud rounded-full border px-4 py-2 transition-colors duration-300 ${filter === f ? "border-ink bg-ink text-bg" : "border-line text-ink-2 hover:border-ink-2 hover:text-ink"}`}
            >
              {f}
            </button>
          ))}
        </div>

        <ul className="relative mt-10 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>li]:mb-5">
          {DESIGN_WORK.map((piece, i) => (
            <li key={piece.title} data-design-tile data-category={piece.category} className="group relative break-inside-avoid overflow-hidden rounded-2xl border border-line">
              <RevealPrint
                src={piece.image}
                sizes="(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 92vw"
                width={piece.width}
                height={piece.height}
                index={i}
                sweepDelay={(i % 3) * 0.25}
                label={`View ${piece.title}, ${piece.client}`}
                cursor="View"
                numberClass="text-[34cqw]"
                className="relative block w-full"
                onActivate={(tile) => setOpened({ piece, tile, frame: tile.firstElementChild as HTMLElement })}
              >
                <span className="pointer-events-none absolute inset-x-0 bottom-0 block bg-gradient-to-t from-black/90 via-black/50 to-transparent p-5 pt-16">
                  <span className="subheading block text-white">{piece.title}</span>
                  <span className="hud mt-2 block text-white/75">{piece.client}</span>
                </span>
              </RevealPrint>
              {i === 4 && <Fragment id="well" className="right-3 top-3 text-white" />}
            </li>
          ))}
        </ul>

        {/* branding case study */}
        <article data-maux aria-labelledby="maux-title" className="mt-[12svh] grid gap-8 lg:grid-cols-3">
          <div data-maux-reveal className="grid content-between gap-10 rounded-2xl border border-line bg-bg p-[clamp(1.25rem,2.5vw,2rem)]">
            <div className="grid gap-4">
              <p className="hud text-accent-ink">
                {MAUX_INDIA.label} · {MAUX_INDIA.year}
              </p>
              <h3 id="maux-title" className="subheading text-ink">
                {MAUX_INDIA.title}
              </h3>
              <p className="hud text-ink-2">&ldquo;{MAUX_INDIA.tagline}&rdquo;</p>
              <p className="desc">{MAUX_INDIA.summary}</p>
            </div>
            <div className="grid gap-4">
              <ul aria-label="Colour palette" className="grid grid-cols-4 gap-2">
                {MAUX_INDIA.palette.map((c) => (
                  <li key={c.hex} className="grid content-start gap-2">
                    <span aria-hidden className="h-14 rounded-lg border border-line" style={{ background: c.hex }} />
                    <span className="hud text-[0.6rem] leading-snug text-ink-2">
                      {c.name}
                      <br />
                      {c.hex}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="hud text-ink-2">Type: {MAUX_INDIA.type}</p>
            </div>
          </div>
          {[
            { ...MAUX_INDIA.dark, label: "Primary logo · dark", alt: "Maux India logo in red on black, with the tagline Engineered to perform" },
            { ...MAUX_INDIA.light, label: "Logo · light", alt: "Maux India logo in black on white, with the tagline Engineered to perform" },
          ].map((shot) => (
            <figure key={shot.src} data-maux-reveal className="grid content-start gap-3">
              <div className="overflow-hidden rounded-2xl border border-line bg-black">
                <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(min-width: 1024px) 31vw, 92vw" className="block h-auto w-full" />
              </div>
              <figcaption className="hud text-ink-2">{shot.label}</figcaption>
            </figure>
          ))}
          <figure data-maux-reveal className="grid gap-3 lg:col-span-3">
            <div className="overflow-hidden rounded-2xl border border-line bg-black">
              <Image
                src={MAUX_INDIA.system.src}
                alt="Maux India logo system: concept, breakdown into structural pillars and piping connections, construction grid, meaning, and monochrome, outline and icon versions"
                width={MAUX_INDIA.system.width}
                height={MAUX_INDIA.system.height}
                sizes="(min-width: 1024px) 94vw, 92vw"
                className="block h-auto w-full"
              />
            </div>
            <figcaption className="hud text-ink-2">Logo system · pillars + piping = one structure</figcaption>
          </figure>
        </article>

        {/* UI/UX case study */}
        <article data-fresh-basket aria-labelledby="fb-title" className="mt-[12svh] grid gap-8 lg:grid-cols-[1fr_1fr_1fr]">
          <div data-fb-reveal className="grid content-between gap-10 rounded-2xl border border-line bg-bg p-[clamp(1.25rem,2.5vw,2rem)]">
            <div className="grid gap-4">
              <p className="hud text-accent-ink">UI/UX · Figma prototype</p>
              <h3 id="fb-title" className="subheading text-ink">
                {FRESH_BASKET.title}
              </h3>
              <p className="desc">{FRESH_BASKET.summary}</p>
            </div>
            <Image src={FRESH_BASKET.logo.src} alt="Fresh Basket logo" width={FRESH_BASKET.logo.width} height={FRESH_BASKET.logo.height} className="w-[min(60%,13rem)]" />
            <div aria-label="Colour palette" role="img" className="flex h-14 overflow-hidden rounded-lg">
              {FRESH_BASKET.palette.map((c) => (
                <span key={c} className="flex-1" style={{ background: c }} />
              ))}
            </div>
          </div>
          {[
            { ...FRESH_BASKET.screens, label: "App screens", alt: "All Fresh Basket app screens laid out in Figma" },
            { ...FRESH_BASKET.flow, label: "Prototype flow", alt: "Fresh Basket screens connected by prototype arrows in Figma" },
          ].map((shot) => (
            <figure key={shot.src} data-fb-reveal className="grid content-start gap-3">
              <div className="overflow-hidden rounded-2xl border border-line bg-black">
                <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(min-width: 1024px) 31vw, 92vw" className="block h-auto w-full" />
              </div>
              <figcaption className="hud text-ink-2">{shot.label}</figcaption>
            </figure>
          ))}
        </article>
      </div>

      {opened && <Lightbox opened={opened} onClosed={closeLightbox} />}
    </section>
  );
}
