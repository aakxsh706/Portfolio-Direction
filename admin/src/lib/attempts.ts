import "server-only";

/**
 * Slows down password guessing: five wrong tries from one address locks it out for 15 minutes.
 * This lives in the server's memory, so on Vercel each running instance keeps its own count and
 * a restart clears it. It's a speed bump; the real defence is a long password.
 */
const LIMIT = 5;
const LOCK_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; lockedUntil: number }>();

export function isLocked(address: string) {
  const entry = failures.get(address);
  if (!entry) return false;
  if (entry.lockedUntil && entry.lockedUntil <= Date.now()) {
    failures.delete(address);
    return false;
  }
  return entry.lockedUntil > Date.now();
}

export function recordFailure(address: string) {
  const entry = failures.get(address) ?? { count: 0, lockedUntil: 0 };
  entry.count += 1;
  if (entry.count >= LIMIT) entry.lockedUntil = Date.now() + LOCK_MS;
  failures.set(address, entry);
  // keep the map from growing without bound
  if (failures.size > 5000) failures.delete(failures.keys().next().value!);
}

export function clearFailures(address: string) {
  failures.delete(address);
}
