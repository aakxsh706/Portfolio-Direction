"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CHAPTERS, PROFILE } from "@/lib/content";
import { useJourney } from "@/lib/journey";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/motion";
import { trackContact, trackCta } from "@/lib/tracking";
import { SoundToggle } from "@/components/ui/SoundToggle";
import { scrollToTarget, useLenis } from "./SmoothScroll";

export function Nav() {
  const lenis = useLenis();
  const chapter = useJourney((s) => s.chapter);
  const ready = useJourney((s) => s.ready);
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const pill = useRef<HTMLUListElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  const go = useCallback(
    (id: string) => {
      setOpen(false);
      // wait one frame so Lenis is restarted before we ask it to move
      requestAnimationFrame(() => scrollToTarget(lenis, `#${id}`, 2.2));
    },
    [lenis],
  );

  // entrance once the loader has finished
  useGSAP(
    () => {
      if (!ready) return;
      if (prefersReducedMotion()) return;
      gsap.from("[data-nav-item]", { yPercent: -140, opacity: 0, duration: 1.4, stagger: 0.08, ease: "expo.out", delay: 0.6 });
    },
    { scope: bar, dependencies: [ready] },
  );

  // slide the active-chapter marker under the current link
  useEffect(() => {
    const list = pill.current;
    const mark = indicator.current;
    if (!list || !mark) return;
    const place = () => {
      const link = list.querySelector<HTMLElement>(`[data-index="${chapter}"]`);
      if (!link) return;
      gsap.to(mark, {
        x: (link.parentElement as HTMLElement).offsetLeft,
        width: link.offsetWidth,
        duration: prefersReducedMotion() ? 0 : 0.9,
        ease: "expo.out",
      });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [chapter]);

  return (
    <>
      <header ref={bar} className="pointer-events-none fixed inset-x-0 top-0 z-50 text-ink">
        <a
          href="#main"
          className="hud pointer-events-auto absolute left-4 top-4 -translate-y-20 rounded-full bg-white px-4 py-3 text-black focus:translate-y-0"
        >
          Skip to content
        </a>
        {/* a frosted bar keeps the links readable over the page; the film stays uncovered */}
        <div
          aria-hidden
          className={`absolute inset-0 border-b border-white/10 bg-[#0b0d10]/85 backdrop-blur-xl transition-opacity duration-500 ${chapter > 0 && !open ? "opacity-100" : "opacity-0"}`}
        />
        <div className="relative flex items-center justify-between gap-4 px-[clamp(1rem,4vw,3rem)] py-[clamp(0.6rem,1vw,0.9rem)]">
          <a
            data-nav-item
            href="#story"
            onClick={(e) => {
              e.preventDefault();
              go("story");
            }}
            className="pointer-events-auto group flex items-center gap-3"
            aria-label={`${PROFILE.name}, back to the start`}
          >
            <span aria-hidden className="display text-[1.45rem] leading-[0.82] tracking-wide">
              Aakash
              <br />
              <span className="tracking-[0.18em]">A.</span>
            </span>
            <span className="hidden font-mono text-[0.72rem] leading-snug sm:block xl:hidden 2xl:block">
              <span className="block font-medium">{PROFILE.name}</span>
              <span className="block opacity-60">{PROFILE.short}</span>
            </span>
          </a>

          <nav
            data-nav-item
            aria-label="Chapters"
            className={`pointer-events-auto hidden xl:block ${open ? "invisible" : ""}`}
          >
            <ul
              ref={pill}
              className="relative flex items-center rounded-full border border-current/30 p-1"
            >
              <span
                ref={indicator}
                aria-hidden
                className="absolute left-0 top-1 h-[calc(100%-0.5rem)] w-0 rounded-full bg-current"
              />
              {CHAPTERS.map((c) => (
                <li key={c.id} className="relative">
                  <a
                    href={`#${c.id}`}
                    data-index={c.index}
                    aria-current={chapter === c.index ? "true" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      go(c.id);
                    }}
                    className={`hud relative flex items-center gap-2 rounded-full px-3 py-2.5 transition-colors duration-500 2xl:px-4 ${
                      chapter === c.index ? "text-bg" : "opacity-70 hover:opacity-100"
                    }`}
                  >
                    <span className="hidden opacity-60 2xl:inline">{c.number}</span>
                    {c.nav}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="pointer-events-auto flex items-center gap-2">
            {/* the entrance animates this wrapper: the link's own hover transition would fight it */}
            <div data-nav-item className={open ? "invisible" : ""}>
              <a
                href="#enquiry"
                onClick={(e) => {
                  e.preventDefault();
                  trackCta("Hire me", "nav");
                  go("enquiry");
                }}
                className="hud flex h-11 items-center whitespace-nowrap rounded-full bg-ink px-4 text-bg transition-transform hover:-translate-y-0.5"
              >
                Hire me
              </a>
            </div>
            <div data-nav-item className={chapter === 0 ? "hidden" : "hidden sm:block"}>
              <SoundToggle />
            </div>
            <button
              data-nav-item
              ref={menuButton}
              type="button"
              data-cursor={open ? "Close" : "Menu"}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
              className="group relative z-[2] flex h-11 items-center gap-3 rounded-full border border-current/30 pl-4 pr-3 transition-colors duration-500 hover:border-current"
            >
              <span className="hud hidden sm:inline">{open ? "Close" : "Menu"}</span>
              <span aria-hidden className="relative block h-3 w-5">
                <span
                  className={`absolute left-0 h-px w-full bg-current transition-all duration-700 ease-[var(--ease-cine)] ${
                    open ? "top-1/2 rotate-[135deg]" : "top-0 group-hover:w-3/5"
                  }`}
                />
                <span
                  className={`absolute bottom-0 right-0 h-px w-full bg-current transition-all duration-700 ease-[var(--ease-cine)] ${
                    open ? "bottom-1/2 translate-y-px -rotate-[135deg]" : "group-hover:w-4/5"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <MenuOverlay open={open} chapter={chapter} onClose={() => setOpen(false)} onGo={go} returnFocus={menuButton} />
    </>
  );
}

function MenuOverlay({
  open,
  chapter,
  onClose,
  onGo,
  returnFocus,
}: {
  open: boolean;
  chapter: number;
  onClose: () => void;
  onGo: (id: string) => void;
  returnFocus: React.RefObject<HTMLButtonElement | null>;
}) {
  const lenis = useLenis();
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [visible, setVisible] = useState(false);

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      tl.current = gsap
        .timeline({
          paused: true,
          defaults: { ease: "expo.inOut", duration: reduce ? 0 : 1.1 },
          onReverseComplete: () => setVisible(false),
        })
        .fromTo(root.current, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" })
        .fromTo(
          "[data-menu-link]",
          { yPercent: 115, rotate: 4 },
          { yPercent: 0, rotate: 0, duration: reduce ? 0 : 1.2, stagger: reduce ? 0 : 0.06, ease: "expo.out" },
          reduce ? 0 : 0.45,
        )
        .fromTo("[data-menu-fade]", { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.05, ease: "expo.out" }, reduce ? 0 : 0.7);
    },
    { scope: root },
  );

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- mount the overlay before animating it in
      setVisible(true);
      lenis?.stop();
      tl.current?.timeScale(1).play();
      requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("[data-menu-link] a")?.focus());
    } else if (tl.current && tl.current.progress() > 0) {
      lenis?.start();
      tl.current.timeScale(1.6).reverse();
      returnFocus.current?.focus();
    }
  }, [open, lenis, returnFocus]);

  // Esc closes; Tab stays inside the overlay (plus the menu button)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !root.current) return;
      const focusables = [
        returnFocus.current,
        ...root.current.querySelectorAll<HTMLElement>("a, button"),
      ].filter(Boolean) as HTMLElement[];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, returnFocus]);

  return (
    <div
      ref={root}
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      inert={!open}
      className="fixed inset-0 z-[45] overflow-y-auto bg-bg-2 text-ink"
      style={{ visibility: visible || open ? "visible" : "hidden", clipPath: "inset(0% 0% 100% 0%)" }}
      data-lenis-prevent
    >
      <div className="mx-auto grid min-h-full grid-cols-1 gap-12 px-[clamp(1rem,4vw,3rem)] pb-10 pt-28 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <nav aria-label="Menu">
          <ol className="group/menu">
            {CHAPTERS.map((c) => (
              <li key={c.id} className="overflow-hidden border-b border-line/80">
                <div data-menu-link>
                  <a
                    href={`#${c.id}`}
                    data-cursor="Jump"
                    aria-current={chapter === c.index ? "true" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onGo(c.id);
                    }}
                    className="group/link flex items-baseline gap-[3vw] py-2 transition-opacity duration-500 group-hover/menu:opacity-35 hover:!opacity-100 focus-visible:!opacity-100"
                  >
                    <span className="hud w-8 shrink-0 text-ink-2">{c.number}</span>
                    <span className="display text-[clamp(2.75rem,8vw,7.5rem)] leading-[1.02] transition-transform duration-700 ease-[var(--ease-soft)] group-hover/link:translate-x-4 group-hover/link:text-accent">
                      {c.nav}
                    </span>
                    <span className="hud ml-auto hidden text-ink-2 opacity-0 transition-opacity duration-500 group-hover/link:opacity-100 md:block">
                      {c.title}
                    </span>
                    {chapter === c.index && (
                      <span className="hud ml-auto flex items-center gap-2 text-accent-ink md:ml-0">
                        <span className="size-1.5 rounded-full bg-accent" /> You are here
                      </span>
                    )}
                  </a>
                </div>
              </li>
            ))}
          </ol>
        </nav>

        <div className="grid gap-10 lg:justify-self-end lg:text-right">
          <p data-menu-fade className="desc max-w-sm lg:ml-auto">
            “{CHAPTERS[chapter].blurb}”
          </p>
          <div data-menu-fade className="grid gap-2">
            <span className="hud text-ink-2">Write to me</span>
            <a href={`mailto:${PROFILE.email}`} onClick={() => trackContact("email", "menu")} className="text-2xl underline decoration-line underline-offset-8 hover:decoration-accent">
              {PROFILE.email}
            </a>
          </div>
          <div data-menu-fade className="hud flex gap-6 text-ink-2 lg:justify-end">
            <span>{PROFILE.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
