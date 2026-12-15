"use client";
import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 5_000);
  return () => clearInterval(id);
};

/** The time in Bali, UTC+8 all year. Empty until the page is live. */
export function Clock() {
  const min = useSyncExternalStore<number | null>(subscribe, () => Math.floor(Date.now() / 60_000), () => null);
  const t = min === null ? "24:00" : new Date(min * 60_000 + 8 * 3_600_000).toISOString().slice(11, 16);
  return <span className="cut num" data-t={t}><span>{t}</span></span>;
}
