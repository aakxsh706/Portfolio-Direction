"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { captureAttribution } from "@/lib/attribution";
import { META_PIXEL_ID } from "@/lib/site";
import { getConsent, loadPixel, subscribeConsent, trackPageView, trackView } from "@/lib/tracking";
import { countVisit } from "@/lib/visits";

/** Campaign attribution for the visit, and the Pixel once the visitor has agreed to it. */
export function Tracking() {
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribeConsent, getConsent, () => null);
  const active = !!META_PIXEL_ID && consent === "granted";

  useEffect(captureAttribution, []);

  useEffect(() => countVisit(pathname), [pathname]);

  useEffect(() => {
    if (!active) return;
    loadPixel();
    trackPageView(pathname);
  }, [active, pathname]);

  // on the portfolio, each section counts once as it reaches the middle of the screen
  useEffect(() => {
    if (!active || pathname !== "/") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.id !== "story") trackView(entry.target.id, "portfolio");
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll("section[data-chapter]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [active, pathname]);

  return null;
}

/** Marks a service landing page as viewed. */
export function TrackServiceView({ name }: { name: string }) {
  const consent = useSyncExternalStore(subscribeConsent, getConsent, () => null);
  useEffect(() => {
    if (META_PIXEL_ID && consent === "granted") {
      loadPixel();
      trackView(name, "service");
    }
  }, [consent, name]);
  return null;
}
