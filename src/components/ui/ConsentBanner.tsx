"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { META_PIXEL_ID } from "@/lib/site";
import { getConsent, resetConsent, setConsent, subscribeConsent } from "@/lib/tracking";

const useConsent = () => useSyncExternalStore(subscribeConsent, getConsent, () => "denied" as const);

/** Only appears when the Pixel is configured: with no tracking there is nothing to ask about. */
export function ConsentBanner() {
  const consent = useConsent();
  if (!META_PIXEL_ID || consent !== null) return null;
  return (
    <aside aria-label="Cookie choice" className="fixed inset-x-3 bottom-3 z-[60] mx-auto grid max-w-xl gap-4 rounded-2xl border border-line bg-surface p-5 text-ink shadow-2xl shadow-black/60">
      <p className="text-sm leading-relaxed text-ink-2">
        May I use the Meta Pixel to measure whether my ads bring visitors here? It sets cookies and tells Meta about your visit.{" "}
        <Link href="/privacy/" className="text-ink underline underline-offset-4">
          Privacy policy
        </Link>
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={() => setConsent("granted")} className="hud flex-1 rounded-full bg-ink px-4 py-3 text-bg">
          Accept
        </button>
        <button type="button" onClick={() => setConsent("denied")} className="hud flex-1 rounded-full border border-ink/50 px-4 py-3 text-ink">
          Decline
        </button>
      </div>
    </aside>
  );
}

/** Lets a visitor change their mind from the privacy page. */
export function ConsentControls() {
  const consent = useConsent();
  if (!META_PIXEL_ID) return <p className="desc">The Meta Pixel is not switched on for this site right now, so there is nothing to choose.</p>;
  return (
    <div className="grid justify-items-start gap-3">
      <p className="desc">Your current choice: {consent === "granted" ? "accepted" : consent === "denied" ? "declined" : "not chosen yet"}.</p>
      <button type="button" onClick={resetConsent} className="hud rounded-full border border-ink/50 px-4 py-3 text-ink">
        Change my choice
      </button>
    </div>
  );
}
