import "server-only";
import type { Config } from "./config";

type DayStat = { day: string; daily: number };
type Hit = { path: string; title?: string; count: number; event: boolean; stats?: DayStat[] };
type HitsResponse = { hits: Hit[]; more: boolean };
type StatsResponse = { stats: { name: string; count: number }[]; more: boolean };

export type Row = { name: string; count: number };
export type EventRow = { action: string; from: string; campaign: string; count: number };
export type EventGroup = { action: string; count: number; rows: EventRow[] };

export type Dashboard = {
  days: number;
  from: string;
  to: string;
  visits: number;
  daily: { day: string; count: number }[];
  pages: (Row & { title: string })[];
  events: EventGroup[];
  enquiries: number;
  delivered: number;
  whatsappTaps: number;
  buttonPresses: number;
  campaigns: Row[];
  referrers: Row[];
  countries: Row[];
  devices: Row[];
  systems: Row[];
  partial: boolean;
};

export class GoatCounterError extends Error {
  constructor(readonly status: number) {
    super(`GoatCounter answered ${status}`);
  }
}

/** Results are kept for a minute, so refreshing doesn't spend the API's 4 requests a second. */
const cache = new Map<string, { at: number; data: unknown }>();
const TTL = 60_000;

/** At most one request every 300ms from this server, so a dashboard load stays under the limit. */
const GAP = 300;
let nextSlot = 0;
async function waitTurn() {
  const now = Date.now();
  const slot = Math.max(now, nextSlot);
  nextSlot = slot + GAP;
  if (slot > now) await new Promise((resolve) => setTimeout(resolve, slot - now));
}

async function call<T>(config: Config, path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(`${config.goatcounterUrl}/api/v0/${path}`);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  const key = url.toString();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.data as T;

  for (let attempt = 0; ; attempt++) {
    await waitTurn();
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status === 429 && attempt < 2) {
      const wait = Math.min(Number(response.headers.get("X-Rate-Limit-Reset")) || 1, 3);
      await new Promise((resolve) => setTimeout(resolve, wait * 1000));
      continue;
    }
    if (!response.ok) throw new GoatCounterError(response.status);
    const data = (await response.json()) as T;
    cache.set(key, { at: Date.now(), data });
    if (cache.size > 200) cache.delete(cache.keys().next().value!);
    return data;
  }
}

/** GoatCounter wants times rounded to the hour. */
const hourIso = (date: Date) => `${date.toISOString().slice(0, 13)}:00:00Z`;
const isoDay = (date: Date) => date.toISOString().slice(0, 10);

/**
 * The site names its events "Action · where · campaign name", e.g.
 * "WhatsApp tap · contact · campaign diwali-offer" (see src/lib/visits.ts in the portfolio).
 */
export function parseEvent(name: string): Omit<EventRow, "count"> {
  const [action = name, from = "", ...rest] = name.split(" · ");
  const campaign = rest.join(" · ").replace(/^campaign\s+/, "");
  return { action: action.trim(), from: from.trim(), campaign: campaign.trim() };
}

/**
 * GoatCounter can return several entries with no name (a country or device it couldn't detect,
 * each under its own internal id). They all read as "Unknown", so they're merged into one row,
 * and the list is re-ranked by count. Groups GoatCounter lists with no visits are left out.
 */
const rows = (response: StatsResponse) => {
  const merged = new Map<string, number>();
  for (const { name, count } of response.stats) {
    const label = name?.trim() || "Unknown";
    merged.set(label, (merged.get(label) ?? 0) + count);
  }
  return [...merged]
    .map(([name, count]) => ({ name, count }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count);
};

export async function loadDashboard(config: Config, days: number): Promise<Dashboard> {
  const end = new Date();
  end.setUTCMinutes(0, 0, 0);
  end.setUTCHours(end.getUTCHours() + 1);
  const start = new Date(end.getTime() - days * 24 * 60 * 60 * 1000);
  const range = { start: hourIso(start), end: hourIso(end) };

  // one at a time, to stay inside the rate limit
  const hits = await call<HitsResponse>(config, "stats/hits", { ...range, limit: "100" });
  const list = async (page: string) => rows(await call<StatsResponse>(config, `stats/${page}`, { ...range, limit: "8" }));
  const campaigns = await list("campaigns");
  const referrers = await list("toprefs");
  const countries = await list("locations");
  const devices = await list("sizes");
  const systems = await list("systems");

  const pageHits = hits.hits.filter((h) => !h.event);
  const eventHits = hits.hits.filter((h) => h.event);

  // every day in the range, including the quiet ones
  const perDay = new Map<string, number>();
  for (let t = start.getTime(); t < end.getTime(); t += 24 * 60 * 60 * 1000) perDay.set(isoDay(new Date(t)), 0);
  for (const page of pageHits) for (const s of page.stats ?? []) if (perDay.has(s.day)) perDay.set(s.day, perDay.get(s.day)! + s.daily);

  const groups = new Map<string, EventGroup>();
  for (const hit of eventHits) {
    const row = { ...parseEvent(hit.path), count: hit.count };
    const group = groups.get(row.action) ?? { action: row.action, count: 0, rows: [] };
    group.count += row.count;
    group.rows.push(row);
    groups.set(row.action, group);
  }
  const events = [...groups.values()].sort((a, b) => b.count - a.count);
  for (const group of events) group.rows.sort((a, b) => b.count - a.count);
  const sum = (test: (action: string) => boolean) => events.filter((g) => test(g.action)).reduce((total, g) => total + g.count, 0);

  return {
    days,
    from: isoDay(start),
    to: isoDay(new Date(end.getTime() - 1)),
    visits: pageHits.reduce((total, p) => total + p.count, 0),
    daily: [...perDay].map(([day, count]) => ({ day, count })),
    pages: pageHits.map((p) => ({ name: p.path, title: p.title ?? "", count: p.count })).sort((a, b) => b.count - a.count),
    events,
    enquiries: sum((a) => a.startsWith("Enquiry form")),
    delivered: sum((a) => a === "Enquiry delivered"),
    whatsappTaps: sum((a) => a === "WhatsApp tap"),
    buttonPresses: sum((a) => a.startsWith("Button:")),
    campaigns,
    referrers,
    countries,
    devices,
    systems,
    partial: hits.more,
  };
}
