import type { MetadataRoute } from "next";
import { SERVICES } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...SERVICES.map((s) => `/services/${s.slug}/`), "/privacy/"].map((path) => ({ url: `${SITE_URL}${path}` }));
}
