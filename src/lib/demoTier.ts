"use client";

import { useSyncExternalStore } from "react";
import { TOTAL_SPEND, getLevel, type LevelInfo, type Tier } from "@/data/loyalty";

/* Demo-only: lets the left sidebar preview the app as a Crew / Club / Circle member.
   The choice is kept in sessionStorage so it survives navigation. */

const KEY = "moo-demo-tier";
const EVENT = "moo-demo-tier";

/** Sample total spend used for each previewed tier (Rp). */
export const DEMO_SPEND: Record<Tier, number> = {
  Crew: TOTAL_SPEND, // Rp 1.150.000
  Club: 2200000,
  Circle: 3500000,
};

const isTier = (v: string | null): v is Tier => v === "Crew" || v === "Club" || v === "Circle";

function read(): Tier | null {
  try {
    const v = sessionStorage.getItem(KEY);
    return isTier(v) ? v : null;
  } catch {
    return null;
  }
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Set (or clear with null) the previewed tier. */
export function setDemoTier(tier: Tier | null) {
  try {
    if (tier) sessionStorage.setItem(KEY, tier);
    else sessionStorage.removeItem(KEY);
  } catch {
    /* storage unavailable: preview just won't persist */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** The previewed tier, or null when showing the member's real data. */
export function useDemoTier(): Tier | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

/** Level info for the current member, honouring the sidebar preview. */
export function useLevel(): LevelInfo {
  const demo = useDemoTier();
  return getLevel(demo ? DEMO_SPEND[demo] : TOTAL_SPEND);
}
