import { META_PIXEL_ID } from "./site";
import { countEvent } from "./visits";

/**
 * Meta Pixel, behind the visitor's consent. Nothing loads and nothing is sent until
 * they accept. Events carry the kind of action only, never what someone typed.
 */
export type Consent = "granted" | "denied" | null;

type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: unknown;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const CONSENT_KEY = "ochre:consent";
const listeners = new Set<() => void>();
let cached: Consent | undefined;

export function getConsent(): Consent {
  if (cached !== undefined) return cached;
  try {
    const saved = localStorage.getItem(CONSENT_KEY);
    cached = saved === "granted" || saved === "denied" ? saved : null;
  } catch {
    cached = null;
  }
  return cached;
}

export function subscribeConsent(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setConsent(value: Exclude<Consent, null>) {
  cached = value;
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* storage unavailable: the choice lasts for this page only */
  }
  window.fbq?.("consent", value === "granted" ? "grant" : "revoke");
  listeners.forEach((l) => l());
}

/** Clears the choice, so the banner asks again. */
export function resetConsent() {
  window.fbq?.("consent", "revoke");
  cached = null;
  try {
    localStorage.removeItem(CONSENT_KEY);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

/** Meta's base code. autoConfig stays off so it can't collect button text or form details on its own. */
export function loadPixel() {
  if (!META_PIXEL_ID || window.fbq) return;
  const fbq = function (this: unknown) {
    // Meta's queue expects the arguments object itself
    // eslint-disable-next-line prefer-rest-params
    const args = arguments;
    // eslint-disable-next-line prefer-spread
    if (fbq.callMethod) fbq.callMethod.apply(fbq, args as unknown as unknown[]);
    else fbq.queue.push(args);
  } as unknown as Fbq;
  window.fbq = fbq;
  window._fbq = window._fbq ?? fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
  fbq("set", "autoConfig", false, META_PIXEL_ID);
  fbq("init", META_PIXEL_ID);
}

const canTrack = () => typeof window !== "undefined" && !!window.fbq && getConsent() === "granted";

/** Also identifies the event for Conversions API deduplication, if a server is added later. */
export function newEventId() {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function trackEvent(name: "ViewContent" | "Contact" | "Lead", params: Record<string, string>, eventId = newEventId()) {
  if (canTrack()) window.fbq?.("track", name, params, { eventID: eventId });
}

const seen = new Set<string>();

/** Once per page and per thing viewed, however often React re-runs an effect. */
function once(key: string, send: () => void) {
  if (seen.has(key)) return;
  seen.add(key);
  send();
}

export function trackPageView(path: string) {
  if (canTrack()) once(`page:${path}`, () => window.fbq?.("track", "PageView", {}, { eventID: newEventId() }));
}

export function trackView(contentName: string, category: "portfolio" | "service") {
  if (canTrack()) once(`view:${contentName}`, () => trackEvent("ViewContent", { content_name: contentName, content_category: category }));
}

const CONTACT_NAMES = { whatsapp: "WhatsApp", email: "Email", phone: "Phone", email_draft: "Email draft" } as const;

/** `viaForm` marks an enquiry sent from the form, so it counts apart from a plain tap on a link. */
export function trackContact(method: keyof typeof CONTACT_NAMES, from: string, viaForm = false) {
  trackEvent("Contact", { content_name: method, content_category: from });
  countEvent(viaForm ? `Enquiry form → ${CONTACT_NAMES[method]}` : `${CONTACT_NAMES[method]} tap`, from);
}

/** An enquiry the form service confirmed it received. */
export function trackLead(service: string, from: string, eventId: string) {
  trackEvent("Lead", { content_name: service, content_category: from }, eventId);
  countEvent("Enquiry delivered", from);
}

export function trackCta(label: string, from: string) {
  countEvent(`Button: ${label}`, from);
  if (canTrack()) window.fbq?.("trackCustom", "EnquiryCTAClick", { content_name: label, content_category: from }, { eventID: newEventId() });
}
