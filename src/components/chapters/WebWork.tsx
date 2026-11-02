"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { chapterById, WEB_SERVICES, WEB_WORK, type WebProject } from "@/lib/content";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/motion";

const chapter = chapterById("web");

/** A tall, generated page for a client site: nav, hero, image, features, quote, footer. */
function SitePreview({ accent, client }: { accent: string; client: string }) {
  const bar = (x: number, y: number, w: number, h = 8, o = 0.18) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="#ffffff" opacity={o} />;
  return (
    <svg viewBox="0 0 400 1040" className="block h-auto w-full" aria-hidden>
      <rect width="400" height="1040" fill="#1a130c" />
      {/* nav */}
      <rect x="24" y="22" width="22" height="22" rx="6" fill={accent} />
      <text x="54" y="38" fill="#fff" fontSize="13" fontFamily="var(--font-sans)" fontWeight="600">
        {client}
      </text>
      {bar(230, 28, 34)}
      {bar(274, 28, 34)}
      <rect x="318" y="20" width="60" height="24" rx="12" fill={accent} />
      {/* hero */}
      <text x="24" y="130" fill="#fff" fontSize="34" fontFamily="var(--font-display)">
        A BOLD HEADLINE
      </text>
      <text x="24" y="168" fill="#fff" fontSize="34" fontFamily="var(--font-display)">
        THAT SELLS.
      </text>
      {bar(24, 192, 240, 8, 0.3)}
      {bar(24, 208, 190, 8, 0.2)}
      <rect x="24" y="236" width="112" height="34" rx="17" fill={accent} />
      <rect x="146" y="236" width="96" height="34" rx="17" fill="none" stroke="#ffffff" strokeOpacity="0.3" />
      {/* image */}
      <defs>
        <linearGradient id={`g-${client.replace(/\W/g, "")}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={accent} />
          <stop offset="1" stopColor="#1a130c" />
        </linearGradient>
      </defs>
      <rect x="24" y="298" width="352" height="190" rx="14" fill={`url(#g-${client.replace(/\W/g, "")})`} />
      <circle cx="300" cy="360" r="46" fill="#ffffff" opacity="0.12" />
      {/* features */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={24 + i * 120} y="520" width="112" height="132" rx="12" fill="#ffffff" opacity="0.05" />
          <rect x={38 + i * 120} y="536" width="26" height="26" rx="8" fill={accent} opacity="0.85" />
          {bar(38 + i * 120, 578, 70, 8, 0.35)}
          {bar(38 + i * 120, 594, 84, 6, 0.15)}
          {bar(38 + i * 120, 606, 60, 6, 0.15)}
        </g>
      ))}
      {/* quote */}
      <rect x="24" y="684" width="352" height="150" rx="14" fill="#ffffff" opacity="0.04" />
      <text x="44" y="740" fill={accent} fontSize="44" fontFamily="var(--font-display)">
        &ldquo;
      </text>
      {bar(80, 724, 250, 8, 0.3)}
      {bar(80, 742, 210, 8, 0.3)}
      {bar(80, 770, 90, 6, 0.18)}
      {/* footer */}
      <rect x="0" y="870" width="400" height="170" fill="#ffffff" opacity="0.03" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          {bar(24 + i * 92, 904, 60, 6, 0.18)}
          {bar(24 + i * 92, 920, 44, 6, 0.1)}
        </g>
      ))}
      <rect x="24" y="980" width="352" height="1" fill="#ffffff" opacity="0.1" />
    </svg>
  );
}

function BrowserCard({ site }: { site: WebProject }) {
  return (
    <article data-web-card className="group grid gap-5">
      <a
        href={site.url}
        target={site.url.startsWith("http") ? "_blank" : undefined}
        rel="noreferrer"
        data-cursor="Visit"
        aria-label={`Visit ${site.client}'s website`}
        className="lift block overflow-hidden rounded-2xl border border-line bg-surface transition-transform duration-700 ease-[var(--ease-soft)] group-hover:-translate-y-1"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <span className="flex gap-1.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-2.5 rounded-full bg-white/15" />
            ))}
          </span>
          <span className="flex-1 truncate rounded-full bg-white/5 px-3 py-1 text-center font-mono text-[0.7rem] text-ink-2">{site.domain}</span>
        </div>
        {/* the page scrolls inside the viewport on hover, like skimming the live site */}
        <div className="relative aspect-[16/10] overflow-hidden">
          <div className="absolute inset-x-0 top-0 transition-transform duration-[3.5s] ease-in-out group-hover:-translate-y-[61.5%] motion-reduce:transition-none">
            {site.image ? (
              <Image src={site.image} alt={`${site.client} website`} width={1600} height={4160} className="block h-auto w-full" />
            ) : (
              <SitePreview accent={site.accent} client={site.client} />
            )}
          </div>
        </div>
      </a>
      <div className="flex items-end justify-between gap-4 px-1">
        <div>
          <h3 className="subheading text-ink">{site.client}</h3>
          <p className="hud mt-2 text-ink-2">
            {site.type} · {site.year}
          </p>
        </div>
        <div className="grid justify-items-end gap-2">
          <span className="hud text-ink-2">{site.stack}</span>
          <span className="hud flex items-center gap-1.5 text-accent-ink">
            Visit site <ArrowUpRight aria-hidden size={13} />
          </span>
        </div>
      </div>
    </article>
  );
}

export function WebWork() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const head = SplitText.create("[data-web-line]", { type: "lines", mask: "lines", linesClass: "split-mask" });
        gsap.from(head.lines, { yPercent: 110, duration: 1.3, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: "[data-web-head]", start: "top 78%" } });
        gsap.from("[data-web-service]", { y: 20, opacity: 0, duration: 0.8, stagger: 0.05, ease: "expo.out", scrollTrigger: { trigger: "[data-web-head]", start: "top 70%" } });
        gsap.utils.toArray<HTMLElement>("[data-web-card]").forEach((card, i) => {
          gsap.from(card, { y: 80, opacity: 0, duration: 1.3, delay: (i % 2) * 0.12, ease: "expo.out", scrollTrigger: { trigger: card, start: "top 88%" } });
        });
        return () => head.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id={chapter.id} data-chapter={chapter.index} aria-labelledby="web-title" className="rules relative border-t border-line bg-bg">
      <div className="px-[clamp(1rem,4vw,3rem)] pb-[14svh] pt-[16svh]">
        <header data-web-head className="grid gap-10 lg:grid-cols-4">
          <p className="hud text-ink">
            ({chapter.number}) {chapter.title}
          </p>
          <h2 id="web-title" className="heading text-ink lg:col-span-2">
            <span data-web-line className="block">
              Websites
            </span>
            <span data-web-line className="block text-accent">
              for real clients
            </span>
          </h2>
          <div className="grid content-end gap-5">
            <p className="desc">I design and build fast, good-looking sites for small businesses, creators and brands, from first sketch to launch.</p>
            <ul className="flex flex-wrap gap-2">
              {WEB_SERVICES.map((s) => (
                <li key={s} data-web-service className="hud rounded-full border border-line px-3 py-1.5 text-ink-2">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </header>

        <div className="mt-[10svh] grid gap-x-[4vw] gap-y-16 md:grid-cols-2">
          {WEB_WORK.map((site, i) => (
            <div key={site.client} className={i % 2 ? "md:mt-[12svh]" : ""}>
              <BrowserCard site={site} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
