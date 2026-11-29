/**
 * Everything specific to a deployment comes from the environment (.env.example lists it).
 * A missing value turns its feature off: nothing here falls back to an invented ID or number.
 */
const digits = (value?: string) => value?.replace(/\D/g, "") ?? "";

const pixelId = digits(process.env.NEXT_PUBLIC_META_PIXEL_ID);
export const META_PIXEL_ID = pixelId.length >= 5 ? pixelId : "";

const whatsapp = digits(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);
export const WHATSAPP_NUMBER = whatsapp.length >= 8 ? whatsapp : "";

const endpoint = process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT ?? "";
export const ENQUIRY_ENDPOINT = endpoint.startsWith("https://") ? endpoint : "";

const goatcounter = (process.env.NEXT_PUBLIC_GOATCOUNTER_URL ?? "").replace(/\/(count)?$/, "");
export const GOATCOUNTER_URL = goatcounter.startsWith("https://") ? goatcounter : "";

export const META_DOMAIN_VERIFICATION = process.env.NEXT_PUBLIC_META_DOMAIN_VERIFICATION ?? "";

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000")).replace(/\/$/, "");

export function whatsappUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
