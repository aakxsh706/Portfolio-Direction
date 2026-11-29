"use client";

import { useEffect, useState } from "react";
import { fetchVisitTotal } from "@/lib/visits";

export function ViewCount() {
  const [total, setTotal] = useState<string | null>(null);
  useEffect(() => {
    fetchVisitTotal().then(setTotal);
  }, []);
  if (!total) return null;
  return <p className="hud text-ink-2">{total} visits so far</p>;
}
