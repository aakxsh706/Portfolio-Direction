import { readAttribution } from "./attribution";
import { GOATCOUNTER_URL } from "./site";

/**
 * Visitor counting through GoatCounter: no cookies and no personal data kept,
 * so unlike the Meta Pixel it doesn't wait for consent. It sees totals, not who someone is.
 */
const counted = new Set<string>();

export function countVisit(path: string) {
  if (!GOATCOUNTER_URL || counted.has(path) || /^(localhost|127\.)/.test(location.hostname)) return;
  counted.add(path);
  const campaign = new URLSearchParams([...new URLSearchParams(location.search)].filter(([name]) => name.startsWith("utm_")));
  const query = new URLSearchParams({ p: path, t: document.title, r: document.referrer, s: `${screen.width},${screen.height},${devicePixelRatio}`, rnd: String(Date.now()) });
  if (campaign.size) query.set("q", campaign.toString());
  if (navigator.webdriver) query.set("b", "153");
  new Image().src = `${GOATCOUNTER_URL}/count?${query}`;
}

/**
 * Counts an action (a WhatsApp tap, an enquiry sent) as a GoatCounter event, so it sits in the same
 * dashboard as the views. Only the action and where on the site it happened are sent, plus the ad
 * campaign that brought the visitor, never anything the visitor typed.
 */
export function countEvent(action: string, from: string) {
  if (!GOATCOUNTER_URL || /^(localhost|127\.)/.test(location.hostname)) return;
  const campaign = readAttribution().utm_campaign;
  const name = [action, from, campaign && `campaign ${campaign}`].filter(Boolean).join(" · ").slice(0, 200);
  const query = new URLSearchParams({ p: name, t: action, e: "true", rnd: String(Date.now()) });
  if (navigator.webdriver) query.set("b", "153");
  new Image().src = `${GOATCOUNTER_URL}/count?${query}`;
}

/** Null if the count isn't available, including when public counts are off in GoatCounter's settings. */
export async function fetchVisitTotal() {
  if (!GOATCOUNTER_URL) return null;
  try {
    const response = await fetch(`${GOATCOUNTER_URL}/counter/TOTAL.json`);
    if (!response.ok) return null;
    const { count } = (await response.json()) as { count?: unknown };
    return typeof count === "string" && /^[\d,.\s]+$/.test(count) ? count.trim() : null;
  } catch {
    return null;
  }
}
