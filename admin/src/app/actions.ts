"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clearFailures, isLocked, recordFailure } from "@/lib/attempts";
import { readConfig } from "@/lib/config";
import { endSession, passwordMatches, startSession } from "@/lib/session";

export type LoginState = { error?: string } | undefined;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function login(_previous: LoginState, form: FormData): Promise<LoginState> {
  const config = readConfig();
  if (config.problems.length) return { error: "The portal isn't set up yet. See the settings listed above." };

  // Vercel sets this header itself, so it's the visitor's real address there
  const address = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isLocked(address)) return { error: "Too many wrong passwords. Try again in 15 minutes." };

  const password = form.get("password");
  if (typeof password !== "string" || !password || password.length > 256 || !passwordMatches(password, config)) {
    recordFailure(address);
    await pause(800);
    return { error: "That password isn't right." };
  }

  clearFailures(address);
  await startSession(config);
  redirect("/");
}

export async function logout() {
  await endSession();
  redirect("/login");
}
