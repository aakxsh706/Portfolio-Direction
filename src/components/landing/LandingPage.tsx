import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ABOUT, PROFILE, VIDEOS, videoStill, WEB_WORK, type Service } from "@/lib/content";
import { TrackServiceView } from "@/components/chrome/Tracking";
import { CtaLink, WhatsAppLink } from "@/components/ui/ContactLinks";
import { EnquiryForm } from "@/components/ui/EnquiryForm";

const gutter = "px-[clamp(1rem,4vw,3rem)]";
const STEPS = [
  { title: "Tell me what you need", text: "Send the form or a message with what you have in mind." },
  { title: "Agree the plan", text: "We settle the scope, the price and the timeline before any work starts." },
  { title: "Review and launch", text: "You see the work as it comes together, and we finish it together." },
];

function WebExamples() {
  return (
    <ul className="grid gap-x-[4vw] gap-y-12 md:grid-cols-2">
      {WEB_WORK.map((site) => (
        <li key={site.client} className="grid content-start gap-4">
          <a href={site.url} target="_blank" rel="noreferrer" aria-label={`Visit ${site.client}'s website`} className="block overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="relative aspect-[16/10] overflow-hidden">
              <Image src={site.image!} alt={`${site.client} website`} width={1600} height={4160} sizes="(min-width: 768px) 48vw, 92vw" className="absolute inset-x-0 top-0 h-auto w-full" />
            </div>
          </a>
          <div className="grid gap-2 px-1">
            <h3 className="subheading text-ink">{site.client}</h3>
            <p className="hud text-ink-2">
              {site.type} · {site.stack}
            </p>
            <p className="desc">{site.objective}</p>
            <p className="hud text-ink-2">My part: {site.contribution}</p>
            <a href={site.url} target="_blank" rel="noreferrer" className="hud flex w-fit items-center gap-1.5 text-ink underline decoration-line underline-offset-4">
              {site.domain} <ArrowUpRight aria-hidden size={13} />
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}

function VideoExamples() {
  return (
    <ul className="grid grid-cols-2 gap-6 lg:flex">
      {VIDEOS.map((v) => {
        const ratio = v.vertical ? 9 / 16 : 16 / 9;
        return (
          <li key={v.id} className={`grid min-w-0 content-start gap-3 lg:[flex:var(--r)_1_0] ${v.vertical ? "" : "col-span-2"}`} style={{ "--r": ratio } as React.CSSProperties}>
            <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer" aria-label={`Watch ${v.title} on YouTube`} className="relative block overflow-hidden rounded-2xl border border-line bg-black" style={{ aspectRatio: ratio }}>
              <Image src={videoStill(v.id)} alt="" fill sizes={v.vertical ? "(min-width: 1024px) 20vw, 46vw" : "(min-width: 1024px) 60vw, 92vw"} className="object-cover" />
            </a>
            <p className="hud text-ink-2">{v.tag}</p>
            <h3 className="subheading text-ink">{v.title}</h3>
            <p className="desc">{v.summary}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** One page per campaign: no film and no heavy motion, so ad traffic on phones gets straight to the point. */
export function LandingPage({ service }: { service: Service }) {
  const message = `Hi Aakash, I saw your ${service.name.toLowerCase()} page and I'd like to discuss a project.`;
  const stats = ABOUT.stats.filter((s) => s.label === "Freelance clients" || s.label === "Hackathons");
  return (
    <div className="ambient relative min-h-svh bg-bg text-ink">
      <TrackServiceView name={service.slug} />
      <header className={`flex items-center justify-between gap-4 border-b border-line py-4 ${gutter}`}>
        {/* no prefetch: the home page's film shouldn't download for visitors who stay here */}
        <Link href="/" prefetch={false} className="font-mono text-sm">
          <span className="block font-medium">{PROFILE.name}</span>
          <span className="block text-xs text-ink-2">See the full portfolio</span>
        </Link>
        <CtaLink href="#enquire" label="Hire me" from={service.slug} className="hud rounded-full bg-ink px-4 py-3 text-bg" />
      </header>

      <main>
        <section className={`grid justify-items-start gap-6 py-[clamp(3rem,10svh,7rem)] ${gutter}`}>
          <p className="hud text-ink-2">{service.kicker}</p>
          <h1 className="heading">
            {service.headline[0]}
            <br />
            <span className="text-accent-2">{service.headline[1]}</span>
          </h1>
          <p className="desc max-w-[60ch]">{service.intro}</p>
          <div className="flex flex-wrap items-center gap-3">
            <CtaLink href="#enquire" label={service.cta} from={service.slug} className="hud rounded-full bg-ink px-6 py-4 text-bg" />
            <WhatsAppLink from={service.slug} message={message} className="hud flex items-center gap-2 rounded-full border border-ink/50 px-6 py-4 text-ink" />
          </div>
          <dl className="mt-4 flex flex-wrap gap-x-12 gap-y-4">
            {stats.map((s) => (
              <div key={s.label} className="grid gap-1">
                <dd className="subheading order-1 text-ink">{s.value}</dd>
                <dt className="hud order-2 text-ink-2">
                  {s.label} · {s.sub}
                </dt>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="work-title" className={`border-t border-line py-[clamp(3rem,10svh,6rem)] ${gutter}`}>
          <h2 id="work-title" className="subheading mb-10">
            Real work you can check
          </h2>
          {service.work === "web" ? <WebExamples /> : <VideoExamples />}
        </section>

        <section aria-labelledby="why-title" className={`border-t border-line py-[clamp(3rem,10svh,6rem)] ${gutter}`}>
          <h2 id="why-title" className="subheading mb-10">
            Why work with me
          </h2>
          <ul className="grid gap-8 md:grid-cols-3">
            {service.benefits.map((b) => (
              <li key={b.title} className="grid content-start gap-2">
                <h3 className="text-lg font-semibold text-ink">{b.title}</h3>
                <p className="desc">{b.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how-title" className={`border-t border-line py-[clamp(3rem,10svh,6rem)] ${gutter}`}>
          <h2 id="how-title" className="subheading mb-10">
            How it works
          </h2>
          <ol className="grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="grid content-start gap-2">
                <span className="hud text-ink-2">0{i + 1}</span>
                <h3 className="text-lg font-semibold text-ink">{s.title}</h3>
                <p className="desc">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="enquire" aria-labelledby="enquire-title" className={`scroll-mt-4 border-t border-line py-[clamp(3rem,10svh,6rem)] ${gutter}`}>
          <div className="relative grid gap-10 overflow-hidden rounded-3xl border border-line bg-surface p-[clamp(1.5rem,4vw,3.5rem)] text-white lg:grid-cols-[1fr_2fr]">
            <div className="grid content-start justify-items-start gap-4">
              <h2 id="enquire-title" className="subheading">
                Let&rsquo;s work together
              </h2>
              <p className="desc">Tell me about the project and I&rsquo;ll get back to you.</p>
              <WhatsAppLink from={service.slug} message={message} className="hud flex items-center gap-2 rounded-full border border-white/40 px-4 py-3" />
            </div>
            <EnquiryForm defaultService={service.formService} from={service.slug} cta={service.cta} />
          </div>
        </section>
      </main>

      <footer className={`flex flex-wrap items-center justify-between gap-4 border-t border-line py-6 ${gutter}`}>
        <p className="hud text-ink-2">© 2026 {PROFILE.name}</p>
        <Link href="/privacy/" className="hud text-ink-2 underline underline-offset-4">
          Privacy policy
        </Link>
      </footer>
      <WhatsAppLink from={`${service.slug}_floating`} message={message} className="hud fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-bg shadow-xl shadow-black/50">
        WhatsApp
      </WhatsAppLink>
    </div>
  );
}
