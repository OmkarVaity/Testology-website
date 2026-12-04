"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, LocateFixed, MapPin, Navigation, Search } from "lucide-react";
import { directionsUrl } from "@/content/clinics";
import { orderUrl } from "@/lib/order-links";
import { geocodeAddress } from "@/lib/geo";
import { setVisitorLocation, useVisitorLocation, type VisitorLocation } from "@/lib/use-visitor-location";
import { track } from "@/lib/analytics";

type NearbyClinic = {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  featured: boolean;
  miles: number;
};
type Nearby = { inArea: number; areaMiles: number; clinics: NearbyClinic[] };

// Homepage: "Drug testing & occupational health near Brookline, MA" with the closest clinics, so visitors
// outside Boston see their own area right away. The first guess comes from the visitor's internet connection
// and can be a town or two off, so it's labelled as approximate with one-tap fixes: "Use my exact location"
// or a zip/city, which update the list in place (and the clinic locator and order form for the rest of the
// visit). Without any location (outside the US, lookup failed, local dev) it starts as a search box.
export function NearYou() {
  const { status, location } = useVisitorLocation();
  const [nearby, setNearby] = useState<Nearby | null>(null);

  // Analytics: how often we can show nearby clinics vs. the search box (the location itself is never sent).
  useEffect(() => {
    if (status === "ready" && !location) track("near-you", { result: "no-location" });
  }, [status, location]);

  useEffect(() => {
    if (!location) return;
    let alive = true;
    fetch("/api/nearby", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // In the body, not the URL: a visitor's location shouldn't end up in logs or history.
      body: JSON.stringify({ lat: location.lat, lng: location.lng }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Nearby | null) => {
        if (!alive) return;
        track("near-you", { result: data?.clinics?.length ? "location" : "no-location" });
        if (data?.clinics?.length) setNearby(data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [location]);

  const showNearby = status === "ready" && location && nearby;

  return (
    <section aria-labelledby="near-you-title" className="border-y border-slate-100 bg-white">
      <div className="container-wide py-10 lg:py-12">
        {showNearby ? <NearbyClinics location={location} nearby={nearby} /> : <FindNearYou />}
      </div>
    </section>
  );
}

function NearbyClinics({ location, nearby }: { location: VisitorLocation; nearby: Nearby }) {
  const place = location.label === "your location" ? "you" : location.label;
  return (
    <>
      <div className="mb-6 flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-primary-700">
            <MapPin className="h-4 w-4" aria-hidden />
            Near you
          </p>
          <h2 id="near-you-title" className="font-display-bolt text-balance text-2xl font-bold text-slate-900 lg:text-3xl">
            Drug testing &amp; occupational health near {place}
          </h2>
          <p className="mt-1 text-slate-600" aria-live="polite">
            {nearby.inArea > 0
              ? `${nearby.inArea.toLocaleString()} ${nearby.inArea === 1 ? "clinic" : "clinics"} within ${nearby.areaMiles} miles. `
              : ""}
            Order online. There&apos;s no payment until a representative calls you.
          </p>
        </div>
        <Link
          href="/clinic-locator"
          className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-semibold text-primary-700 hover:text-primary-800"
        >
          See all clinics near {place}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>

      <ul className="grid gap-4 md:grid-cols-3">
        {nearby.clinics.map((clinic) => (
          <li
            key={clinic.id}
            className={`flex flex-col rounded-2xl border p-5 shadow-sm ${
              clinic.featured ? "border-primary-200 bg-primary-50/50" : "border-slate-100 bg-white"
            }`}
          >
            <div className="mb-1 flex items-start justify-between gap-3">
              <h3 className="font-display-bolt text-base font-semibold text-slate-900">{clinic.name}</h3>
              <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                {clinic.miles} mi
              </span>
            </div>
            {clinic.featured && <p className="mb-1 text-xs font-semibold text-primary-700">Our own clinic</p>}
            <p className="mb-4 text-sm text-slate-500">
              {clinic.address}, {clinic.city}, {clinic.state} {clinic.zip}
            </p>
            <div className="mt-auto flex flex-wrap gap-2">
              <Link
                href={orderUrl({ clinicId: clinic.id })}
                onClick={() => track("near-you-order-click")}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary-600 px-4 text-sm font-semibold text-white transition hover:bg-primary-700"
              >
                Order a test here
              </Link>
              <a
                href={directionsUrl(clinic)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:border-primary-300"
              >
                <Navigation className="h-4 w-4 text-primary-600" aria-hidden />
                Directions
                <span className="sr-only"> to {clinic.name} (opens Google Maps in a new tab)</span>
              </a>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-6 rounded-2xl bg-slate-50 p-4 sm:p-5">
        <p className="mb-3 text-sm text-slate-600">
          {location.approximate ? (
            <>
              <span className="font-semibold text-slate-800">Not quite right?</span> &ldquo;{location.label}&rdquo; is
              estimated from your internet connection and can be a town or two off. Use your exact location or enter
              a zip code.
            </>
          ) : (
            <>Somewhere else? Enter another zip code or city.</>
          )}
        </p>
        <LocationControls showExact={location.approximate} />
      </div>
    </>
  );
}

function FindNearYou() {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-primary-700">
          <MapPin className="h-4 w-4" aria-hidden />
          Brighton, MA and nationwide
        </p>
        <h2 id="near-you-title" className="font-display-bolt text-balance text-2xl font-bold text-slate-900 lg:text-3xl">
          Find drug testing &amp; occupational health near you
        </h2>
        <p className="mt-1 text-slate-600">
          Our Brighton clinic plus 7,600+ partner clinics across the US. Order online, with no payment until we call
          you.
        </p>
      </div>
      <div className="w-full lg:max-w-md">
        <LocationControls showExact />
      </div>
    </div>
  );
}

/**
 * "Use my exact location" and a zip/city search. Both update the location for the whole visit, so the list
 * above refreshes in place. Without JavaScript the search is a plain GET to /clinic-locator?q=…
 */
function LocationControls({ showExact }: { showExact: boolean }) {
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<"search" | "locate" | null>(null);
  const [error, setError] = useState("");

  async function search(e: React.FormEvent) {
    e.preventDefault();
    const text = query.trim();
    if (!text) return;
    setBusy("search");
    setError("");
    track("near-you-search");
    try {
      const result = await geocodeAddress(text);
      if (result) {
        setVisitorLocation({ lat: result.lat, lng: result.lng, city: null, region: null, label: text, approximate: false });
        setQuery("");
      } else {
        setError("We couldn't find that place. Try a 5-digit zip code, or a city and state.");
      }
    } catch {
      setError("Location lookup failed. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  function locateExactly() {
    if (!("geolocation" in navigator)) {
      setError("Your browser can't share your location. Please enter a zip code instead.");
      return;
    }
    setBusy("locate");
    setError("");
    track("near-you-exact-location");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setVisitorLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          city: null,
          region: null,
          label: "your location",
          approximate: false,
        });
        setBusy(null);
      },
      () => {
        setError("We couldn't get your location. Check your browser's location permission, or enter a zip code.");
        setBusy(null);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        {showExact && (
          <button
            type="button"
            onClick={locateExactly}
            disabled={busy !== null}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-primary-200 bg-white px-4 text-sm font-semibold text-primary-700 transition hover:border-primary-400 disabled:opacity-60"
          >
            {busy === "locate" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <LocateFixed className="h-4 w-4" aria-hidden />}
            Use my exact location
          </button>
        )}
        <form action="/clinic-locator" method="get" role="search" onSubmit={search} className="flex flex-1 gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Zip code or city</span>
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input
              name="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              required
              placeholder="Zip code or city"
              autoComplete="postal-code"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-base text-slate-900 focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 sm:text-sm"
            />
          </label>
          <button
            type="submit"
            disabled={busy !== null}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {busy === "search" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : "Show clinics"}
          </button>
        </form>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
