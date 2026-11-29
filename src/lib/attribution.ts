/**
 * Which campaign brought this visitor, kept for the visit and attached to their enquiry.
 * It lives in sessionStorage, so it never leaves the browser unless they send the form.
 */
const KEY = "ochre:attribution";
const PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export type Attribution = Partial<Record<(typeof PARAMS)[number] | "landing_page", string>>;

export function captureAttribution() {
  try {
    if (sessionStorage.getItem(KEY)) return;
    const query = new URLSearchParams(window.location.search);
    const found: Attribution = { landing_page: window.location.pathname };
    for (const name of PARAMS) {
      const value = query.get(name);
      if (value) found[name] = value.slice(0, 120);
    }
    sessionStorage.setItem(KEY, JSON.stringify(found));
  } catch {
    /* storage unavailable: enquiries simply arrive without a source */
  }
}

export function readAttribution(): Attribution {
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
    if (!parsed || typeof parsed !== "object") return {};
    const safe: Attribution = {};
    for (const name of [...PARAMS, "landing_page"] as const) {
      const value = (parsed as Record<string, unknown>)[name];
      if (typeof value === "string") safe[name] = value.slice(0, 120);
    }
    return safe;
  } catch {
    return {};
  }
}
