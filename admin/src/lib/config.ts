import "server-only";

export type Config = {
  password: string;
  secret: string;
  goatcounterUrl: string;
  apiKey: string;
  /** names of settings that are missing or too weak; the portal stays locked while any remain */
  problems: string[];
};

const LOCAL_HOSTS = /^(localhost|127\.0\.0\.1)$/;

/** Everything comes from server-side environment variables; nothing here reaches the browser. */
export function readConfig(): Config {
  const password = process.env.ADMIN_PASSWORD ?? "";
  const secret = process.env.SESSION_SECRET ?? "";
  const goatcounterUrl = (process.env.GOATCOUNTER_URL ?? "").trim().replace(/\/+$/, "");
  const apiKey = (process.env.GOATCOUNTER_API_KEY ?? "").trim();

  const problems: string[] = [];
  if (password.length < 12) problems.push("ADMIN_PASSWORD (at least 12 characters)");
  if (secret.length < 32) problems.push("SESSION_SECRET (at least 32 random characters)");
  if (!validUrl(goatcounterUrl)) problems.push("GOATCOUNTER_URL (your https://….goatcounter.com address)");
  if (!apiKey) problems.push("GOATCOUNTER_API_KEY (a read-only GoatCounter API key)");

  return { password, secret, goatcounterUrl, apiKey, problems };
}

function validUrl(value: string) {
  try {
    const url = new URL(value);
    // plain http is only accepted for a stand-in server on this machine, while developing
    return url.protocol === "https:" || (process.env.NODE_ENV !== "production" && url.protocol === "http:" && LOCAL_HOSTS.test(url.hostname));
  } catch {
    return false;
  }
}
