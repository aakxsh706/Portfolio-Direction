"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { readAttribution } from "@/lib/attribution";
import { PROFILE, SERVICE_OPTIONS, TIMELINES } from "@/lib/content";
import { ENQUIRY_ENDPOINT, WHATSAPP_NUMBER, whatsappUrl } from "@/lib/site";
import { newEventId, trackContact, trackLead } from "@/lib/tracking";

const EMPTY = { name: "", email: "", company: "", service: "", message: "", budget: "", timeline: "" };
type Values = typeof EMPTY;
type Status = "idle" | "sending" | "sent" | "drafted" | "whatsapp" | "failed";

const LIMITS = { name: 100, email: 200, company: 120, message: 2000, budget: 60 };

function validate(v: Values) {
  const errors: Partial<Record<keyof Values, string>> = {};
  if (!v.name.trim()) errors.name = "Please add your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errors.email = "Please add a valid email, so I can reply.";
  if (!v.service) errors.service = "Please choose a service.";
  if (v.message.trim().length < 10) errors.message = "Please add a few words about the project.";
  return errors;
}

function mailtoLink(v: Values, source: string, extra?: string) {
  const body = [`Name: ${v.name}`, `Email: ${v.email}`, v.company ? `Business: ${v.company}` : undefined, `Service: ${v.service}`, v.budget ? `Budget: ${v.budget}` : undefined, v.timeline ? `Timeline: ${v.timeline}` : undefined, "", v.message, extra ? `\n${extra}` : undefined, source ? `\nCame from: ${source}` : undefined]
    .filter((line) => line !== undefined)
    .join("\n");
  return `mailto:${PROFILE.email}?subject=${encodeURIComponent(`Project enquiry from ${v.name}`)}&body=${encodeURIComponent(body)}`;
}

function whatsappLink(v: Values, source: string, extra?: string) {
  const details = [`*New project enquiry*`, `Name: ${v.name}`, `Email: ${v.email}`, v.company ? `Business: ${v.company}` : undefined, `Service: ${v.service}`, v.budget ? `Budget: ${v.budget}` : undefined, v.timeline ? `Timeline: ${v.timeline}` : undefined, "", v.message.slice(0, 1200), extra, source ? `Came from: ${source}` : undefined];
  return whatsappUrl(details.filter((line) => line !== undefined).join("\n"));
}

/**
 * The enquiry form. With a WhatsApp number set it opens WhatsApp with the enquiry filled in, for the
 * visitor to send. If NEXT_PUBLIC_ENQUIRY_ENDPOINT is set it also posts there, and only reports
 * success when that service confirms. With neither set, it opens a filled-in email.
 */
export function EnquiryForm({ defaultService = "", from, extra, cta = "Start your project" }: { defaultService?: string; from: string; extra?: string; cta?: string }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState({ ...EMPTY, service: defaultService });
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [trap, setTrap] = useState("");

  const source = () => {
    const a = readAttribution();
    return [a.utm_source, a.utm_medium, a.utm_campaign, a.utm_content, a.utm_term].filter(Boolean).join(" / ");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    // opened now, while the browser still counts this as the visitor's own click
    const chat = WHATSAPP_NUMBER ? whatsappLink(values, source(), extra) : "";
    if (chat) {
      window.open(chat, "_blank", "noopener");
      trackContact("whatsapp", from, true);
      if (!ENQUIRY_ENDPOINT) {
        setStatus("whatsapp");
        return;
      }
    }

    if (!ENQUIRY_ENDPOINT) {
      // an email draft can't be confirmed as sent, so this never counts as a Lead
      trackContact("email_draft", from, true);
      setStatus("drafted");
      window.location.href = mailtoLink(values, source(), extra);
      return;
    }

    setStatus("sending");
    const eventId = newEventId();
    try {
      const response = await fetch(ENQUIRY_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...values, note: extra, _subject: `Project enquiry from ${values.name}`, _gotcha: trap, event_id: eventId, ...readAttribution() }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) throw new Error(String(response.status));
      trackLead(values.service, from, eventId);
      setStatus("sent");
    } catch {
      // WhatsApp is still open with the enquiry, so that remains the way through
      setStatus(chat ? "whatsapp" : "failed");
    }
  };

  const field = "w-full border-b border-white/35 bg-transparent py-3 text-lg text-white placeholder:text-white/50 focus:border-white focus:outline-none aria-[invalid=true]:border-[#ff9d9d]";

  const bind = (name: keyof Values) => ({
    id: `${id}-${name}`,
    name,
    value: values[name],
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
    onChange: (e: { target: { value: string } }) => {
      setValues({ ...values, [name]: e.target.value });
      if (errors[name]) setErrors({ ...errors, [name]: undefined });
    },
  });

  const label = (name: keyof Values, text: string, required = false) => (
    <label htmlFor={`${id}-${name}`} className="hud text-white/80">
      {text} {required ? "*" : <span className="text-white/50">(optional)</span>}
    </label>
  );

  const error = (name: keyof Values) =>
    errors[name] && (
      <p id={`${id}-${name}-error`} className="text-sm text-[#ffb4b4]">
        {errors[name]}
      </p>
    );

  if (status === "sent") {
    return (
      <div role="status" className="grid content-center justify-items-start gap-4">
        <span className="grid size-12 place-items-center rounded-full bg-ink text-bg">
          <Check aria-hidden size={22} />
        </span>
        <p className="subheading text-white">Thank you, {values.name.trim().split(/\s+/)[0]}</p>
        <p className="desc">Your enquiry has reached me. I&rsquo;ll reply to {values.email.trim()}.</p>
        {WHATSAPP_NUMBER && <p className="desc">If WhatsApp opened as well, press send there for a quicker reply.</p>}
      </div>
    );
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="grid content-start gap-1">
          {label("name", "Name", true)}
          <input {...bind("name")} autoComplete="name" maxLength={LIMITS.name} className={field} placeholder="Your name" />
          {error("name")}
        </div>
        <div className="grid content-start gap-1">
          {label("email", "Email", true)}
          <input {...bind("email")} type="email" inputMode="email" autoComplete="email" maxLength={LIMITS.email} className={field} placeholder="you@business.com" />
          {error("email")}
        </div>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="grid content-start gap-1">
          {label("company", "Business or company")}
          <input {...bind("company")} autoComplete="organization" maxLength={LIMITS.company} className={field} placeholder="Business name" />
        </div>
        <div className="grid content-start gap-1">
          {label("service", "Service", true)}
          <select {...bind("service")} className={`${field} [&>option]:bg-[#171c22]`}>
            <option value="" disabled>
              Choose one
            </option>
            {SERVICE_OPTIONS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          {error("service")}
        </div>
      </div>
      <div className="grid content-start gap-1">
        {label("message", "Project description", true)}
        <textarea {...bind("message")} rows={3} maxLength={LIMITS.message} className={`${field} resize-none`} placeholder="What you need, and what it's for" />
        {error("message")}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="grid content-start gap-1">
          {label("budget", "Budget range")}
          <input {...bind("budget")} maxLength={LIMITS.budget} className={field} placeholder="A rough range is fine" />
        </div>
        <div className="grid content-start gap-1">
          {label("timeline", "Timeline")}
          <select {...bind("timeline")} className={`${field} [&>option]:bg-[#171c22]`}>
            <option value="">Not sure yet</option>
            {TIMELINES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {/* left empty by people; form services discard anything that fills it in */}
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          Leave this empty
          <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
        </label>
      </div>

      <div className="grid justify-items-start gap-4">
        <button type="submit" disabled={status === "sending"} data-cursor="Send" className="hud flex items-center gap-3 rounded-full bg-ink px-6 py-4 text-bg transition-transform hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-60">
          {status === "sending" ? (
            <>
              Sending <LoaderCircle aria-hidden size={15} className="animate-spin" />
            </>
          ) : (
            <>
              {cta} <ArrowRight aria-hidden size={15} />
            </>
          )}
        </button>
        <div aria-live="polite" className="text-sm text-white/80">
          {status === "drafted" && <p>Your email app should open with this filled in. Press send there to reach me.</p>}
          {status === "whatsapp" && (
            <p>
              WhatsApp should open with your enquiry filled in. Press send there to reach me. Nothing opened?{" "}
              <a href={whatsappLink(values, source(), extra)} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                Open WhatsApp
              </a>
            </p>
          )}
          {status === "failed" && (
            <p className="text-[#ffb4b4]">
              That didn&rsquo;t send, and your details are still here. Try again, or{" "}
              <a href={mailtoLink(values, source(), extra)} className="underline underline-offset-4">
                email it to me instead
              </a>
              .
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
