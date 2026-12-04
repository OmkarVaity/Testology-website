"use client";

import { useSyncExternalStore } from "react";

// Where the visitor is, for "clinics near you" (homepage, clinic locator, order form). Starts as an approximate,
// city-level guess from their IP address via the Netlify edge function at /api/geo
// (netlify/edge-functions/geo.ts); that guess can be off by a town or two (it reflects where the internet
// provider's equipment is), so visitors can correct it with "Use my exact location" or a zip code. A correction
// replaces the guess everywhere for the rest of the visit.
//
// Kept in sessionStorage for this browser tab only, never in a URL, never sent anywhere except to find nearby
// clinics. Null outside the US, when it can't be determined, and in local development (no edge function).

export type VisitorLocation = {
  lat: number;
  lng: number;
  city: string | null;
  /** State code, e.g. "MA" (or territory code, e.g. "PR"). */
  region: string | null;
  /** How to name the place: "Somerville, MA", "02135", "Brighton, MA", or "your location". */
  label: string;
  /** True for the IP-based guess; false once the visitor gave an exact location or a zip/city. */
  approximate: boolean;
};

type State = { status: "loading" | "ready"; location: VisitorLocation | null };

const KEY = "visitor-location-v2";
const SERVER_STATE: State = { status: "loading", location: null };

let state: State = SERVER_STATE;
let started = false;
const listeners = new Set<() => void>();

function emit(next: State) {
  state = next;
  for (const listener of listeners) listener();
}

function parse(raw: unknown): VisitorLocation | null {
  const r = raw as Partial<VisitorLocation> | null;
  if (!r || typeof r.lat !== "number" || typeof r.lng !== "number") return null;
  const city = typeof r.city === "string" && r.city ? r.city : null;
  const region = typeof r.region === "string" && r.region ? r.region : null;
  const label =
    typeof r.label === "string" && r.label ? r.label : city && region ? `${city}, ${region}` : (region ?? "your area");
  return { lat: r.lat, lng: r.lng, city, region, label, approximate: r.approximate !== false };
}

function remember(value: VisitorLocation | null) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(value ?? { none: true }));
  } catch {
    // Storage blocked (private mode, settings): we'll simply ask again on the next page.
  }
}

async function load(): Promise<VisitorLocation | null> {
  try {
    const cached = sessionStorage.getItem(KEY);
    if (cached) return parse(JSON.parse(cached));
  } catch {
    // Unreadable or blocked storage: fall through to a fresh lookup.
  }
  try {
    const res = await fetch("/api/geo", { cache: "no-store" });
    const location = res.ok ? parse(await res.json()) : null;
    remember(location);
    return location;
  } catch {
    return null;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) {
    started = true;
    load().then((location) => emit({ status: "ready", location }));
  }
  return () => {
    listeners.delete(listener);
  };
}

/** `status` is "loading" until the first lookup finishes; `location` is null if it couldn't be determined. */
export function useVisitorLocation(): State {
  return useSyncExternalStore(subscribe, () => state, () => SERVER_STATE);
}

/** Replace the location everywhere for this visit (exact location, or a zip/city the visitor entered). */
export function setVisitorLocation(location: VisitorLocation): void {
  remember(location);
  emit({ status: "ready", location });
}

/** The location with "(approximate)" added when it's only the IP-based guess. */
export function describeLocation(location: VisitorLocation): string {
  return location.approximate ? `${location.label} (approximate)` : location.label;
}
