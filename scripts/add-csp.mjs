// Runs after `next build`: adds a Content Security Policy to every exported page, allowing only that
// page's own inline scripts by hash. Hashes change each build, so they can't live in the host's config.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const pixel = (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "").replace(/\D/g, "").length >= 5;
const endpoint = process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT ?? "";
const formOrigin = endpoint.startsWith("https://") ? new URL(endpoint).origin : "";
const goatcounter = process.env.NEXT_PUBLIC_GOATCOUNTER_URL ?? "";
const counterOrigin = goatcounter.startsWith("https://") ? new URL(goatcounter).origin : "";

const list = (...sources) => sources.filter(Boolean).join(" ");
const META_SCRIPT = pixel && "https://connect.facebook.net";
const META_DATA = pixel && "https://www.facebook.com";

function policy(hashes) {
  return [
    "default-src 'self'",
    `script-src ${list("'self'", ...hashes, META_SCRIPT)}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src ${list("'self'", "data:", META_DATA, counterOrigin)}`,
    "font-src 'self'",
    `connect-src ${list("'self'", formOrigin, META_DATA, META_SCRIPT, counterOrigin)}`,
    "frame-src https://www.youtube-nocookie.com",
    "media-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
  ].join("; ");
}

function pages(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return pages(path);
    return entry.name.endsWith(".html") ? [path] : [];
  });
}

const CHARSET = /<meta charset="utf-8"\s*\/?>/i;
let count = 0;
for (const page of pages("out")) {
  const html = readFileSync(page, "utf8");
  if (!CHARSET.test(html)) throw new Error(`${page}: no charset tag to place the policy after`);
  const hashes = new Set();
  for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc=/i.test(attributes) || /application\/ld\+json/i.test(attributes)) continue;
    hashes.add(`'sha256-${createHash("sha256").update(body, "utf8").digest("base64")}'`);
  }
  writeFileSync(page, html.replace(CHARSET, (tag) => `${tag}<meta http-equiv="Content-Security-Policy" content="${policy([...hashes])}"/>`));
  count += 1;
}
console.log(`Content Security Policy added to ${count} pages`);
