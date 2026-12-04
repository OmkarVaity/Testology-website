"use client";

import { useEffect, useState } from "react";

// The visitor's approximate location (city-level, from their IP address), via the Netlify edge function at
// /api/geo (netlify/edge-functions/geo.ts). Fetched at most once per browser tab session and remembered in
// sessionStorage, so moving between pages doesn't repeat it. Null outside the US, when Netlify can't tell,
// and in local development (no edge function there). Never sent anywhere else and never put in a URL.

export type VisitorLocation = {
  lat: number;
  lng: number;
  city: string | null;
  /** State code, e.g. "MA" (or territory code, e.g. "PR"). */
  region: string | null;
  /** "Brookline, MA", or "your area" when the city is unknown. */
  label: string;
};

const KEY = "visitor-location-v1";
let pending: Promise<VisitorLocation | null> | null = null;

function toLocation(raw: { lat?: unknown; lng?: unknown; city?: unknown; region?: unknown } | null): VisitorLocation | null {
  if (!raw || typeof raw.lat !== "number" || typeof raw.lng !== "number") return null;
  const city = typeof raw.city === "string" && raw.city ? raw.city : null;
  const region = typeof raw.region === "string" && raw.region ? raw.region : null;
  return { lat: raw.lat, lng: raw.lng, city, region, label: city && region ? `${city}, ${region}` : (region ?? "your area") };
}

function remember(value: unknown) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(value ?? { none: true }));
  } catch {
    // Storage blocked (private mode, settings): we'll simply ask again on the next page.
  }
}

function loadVisitorLocation(): Promise<VisitorLocation | null> {
  pending ??= (async () => {
    try {
      const cached = sessionStorage.getItem(KEY);
      if (cached) return toLocation(JSON.parse(cached));
    } catch {
      // Unreadable or blocked storage: fall through to a fresh lookup.
    }
    try {
      const res = await fetch("/api/geo", { cache: "no-store" });
      const raw = res.ok ? await res.json() : null;
      remember(raw);
      return toLocation(raw);
    } catch {
      return null;
    }
  })();
  return pending;
}

/** `status` is "loading" until the lookup finishes; `location` is null if it couldn't be determined. */
export function useVisitorLocation(): { status: "loading" | "ready"; location: VisitorLocation | null } {
  const [state, setState] = useState<{ status: "loading" | "ready"; location: VisitorLocation | null }>({
    status: "loading",
    location: null,
  });
  useEffect(() => {
    let alive = true;
    loadVisitorLocation().then((location) => {
      if (alive) setState({ status: "ready", location });
    });
    return () => {
      alive = false;
    };
  }, []);
  return state;
}
