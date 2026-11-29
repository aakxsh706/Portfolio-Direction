"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { chapterById, SERVICES } from "@/lib/content";
import { gsap, MQ, useGSAP } from "@/lib/motion";
import { scrollToTarget, useLenis } from "@/components/chrome/SmoothScroll";
import { WhatsAppLink } from "@/components/ui/ContactLinks";
import { trackCta } from "@/lib/tracking";

const chapter = chapterById("services");

export function Services() {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from("[data-service-row]", { y: 40, opacity: 0, duration: 1.1, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: "[data-service-rows]", start: "top 80%" } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id={chapter.id} data-chapter={chapter.index} aria-labelledby="services-title" className="ambient relative border-t border-line bg-bg px-[clamp(1rem,4vw,3rem)] py-[16svh]">
      <p className="hud mb-[6svh] text-ink">
        ({chapter.number}) {chapter.title}
      </p>
      <h2 id="services-title" className="heading text-ink">
        What I can
        <br />
        <span className="text-accent-2">do for you</span>
      </h2>

      <ol data-service-rows className="mt-[10svh] border-t border-line">
        {SERVICES.map((s, i) => (
          <li key={s.slug} data-service-row className="border-b border-line">
            <Link href={`/services/${s.slug}/`} data-cursor="Open" className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-6 lg:grid-cols-[4rem_1fr_1.2fr_auto]">
              <span className="hud text-ink-2">{String(i + 1).padStart(2, "0")}</span>
              <span className="subheading text-ink">{s.name}</span>
              <span className="desc col-start-2 row-start-2 lg:col-start-3 lg:row-start-1">{s.summary}</span>
              <span className="col-start-3 row-start-1 grid size-11 place-items-center rounded-full border border-line transition-all duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent lg:col-start-4">
                <ArrowUpRight aria-hidden size={18} strokeWidth={1.5} />
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <a
          href="#enquiry"
          onClick={(e) => {
            e.preventDefault();
            trackCta("Request a quote", "services");
            scrollToTarget(lenis, "#enquiry", 1.6);
          }}
          className="hud rounded-full bg-ink px-6 py-4 text-bg transition-transform hover:-translate-y-0.5"
        >
          Request a quote
        </a>
        <WhatsAppLink from="services" message="Hi Aakash, I saw your portfolio and I'd like to discuss a project." className="hud flex items-center gap-2 rounded-full border border-ink/50 px-6 py-4 text-ink" />
      </div>
    </section>
  );
}
