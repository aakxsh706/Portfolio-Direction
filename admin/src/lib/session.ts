import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { Config } from "./config";

/**
 * A stateless session: the cookie holds only an expiry time, signed with HMAC-SHA256.
 * It can't be read by page scripts (httpOnly), isn't sent by other sites (SameSite=Strict),
 * and the signing key includes the password, so changing the password signs everyone out.
 */
const COOKIE = "admin_session";
const HOURS = 12;

const digest = (value: string) => createHash("sha256").update(value).digest();
const signingKey = (config: Config) => digest(`${config.secret}\0${config.password}`);
const sign = (payload: string, config: Config) => createHmac("sha256", signingKey(config)).update(payload).digest("base64url");

/** Compares fixed-length digests, so the time taken says nothing about how close a guess was. */
export function passwordMatches(given: string, config: Config) {
  return timingSafeEqual(digest(given), digest(config.password));
}

export async function startSession(config: Config) {
  const expires = Date.now() + HOURS * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ exp: expires })).toString("base64url");
  (await cookies()).set(COOKIE, `${payload}.${sign(payload, config)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    expires: new Date(expires),
  });
}

export async function hasSession(config: Config) {
  // read the cookie first: it's what makes every page using this render per request, never at build time
  const value = (await cookies()).get(COOKIE)?.value ?? "";
  if (config.problems.length) return false;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return false;

  const expected = Buffer.from(sign(payload, config));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return false;

  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString()) as { exp?: unknown };
    return typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}
