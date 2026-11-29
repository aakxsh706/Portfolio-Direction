import { INSTAGRAM, PROFILE, SERVICES } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

/** Structured data for search engines, using only details already public on the site. */
export function JsonLd({ service }: { service?: { name: string; description: string; path: string } }) {
  const person = {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: PROFILE.name,
    url: `${SITE_URL}/`,
    email: PROFILE.email,
    jobTitle: "Freelance web developer, designer and video editor",
    alumniOf: PROFILE.college,
    address: { "@type": "PostalAddress", addressCountry: "IN" },
    sameAs: ["https://github.com/aakxsh706", INSTAGRAM.href],
    knowsAbout: SERVICES.map((s) => s.name),
  };
  const data = service
    ? { "@context": "https://schema.org", "@graph": [person, { "@type": "Service", name: service.name, description: service.description, url: `${SITE_URL}${service.path}`, provider: { "@id": person["@id"] }, areaServed: "IN" }] }
    : { "@context": "https://schema.org", ...person };
  // "<" is escaped so the content can never close the script tag
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
