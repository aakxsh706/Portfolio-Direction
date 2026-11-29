import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LandingPage } from "@/components/landing/LandingPage";
import { JsonLd } from "@/components/ui/JsonLd";
import { SERVICES } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = SERVICES.find((s) => s.slug === slug);
  if (!service) return {};
  const path = `/services/${slug}/`;
  return {
    title: service.metaTitle,
    description: service.metaDescription,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: "Aakash A", title: `${service.metaTitle} | Aakash A`, description: service.metaDescription, url: path, images: [{ url: "/og.png", width: 1200, height: 630, alt: "Aakash A: websites, design and video" }] },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = SERVICES.find((s) => s.slug === slug);
  if (!service) notFound();
  return (
    <>
      <JsonLd service={{ name: service.name, description: service.metaDescription, path: `/services/${slug}/` }} />
      <LandingPage service={service} />
    </>
  );
}
