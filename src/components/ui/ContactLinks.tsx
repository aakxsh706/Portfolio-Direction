"use client";

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { MessageCircle } from "lucide-react";
import { WHATSAPP_NUMBER, whatsappUrl } from "@/lib/site";
import { trackContact, trackCta } from "@/lib/tracking";

/** Renders nothing until NEXT_PUBLIC_WHATSAPP_NUMBER is set. */
export function WhatsAppLink({ from, message, className, children = "WhatsApp me" }: { from: string; message: string; className?: string; children?: ReactNode }) {
  if (!WHATSAPP_NUMBER) return null;
  return (
    <a href={whatsappUrl(message)} target="_blank" rel="noreferrer" data-cursor="Open" onClick={() => trackContact("whatsapp", from)} className={className}>
      <MessageCircle aria-hidden size={16} /> {children}
    </a>
  );
}

/** An in-page or between-page call to action that counts its clicks. */
export function CtaLink({ label, from, ...props }: { label: string; from: string } & ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        trackCta(label, from);
        props.onClick?.(e);
      }}
    >
      {label}
    </Link>
  );
}
