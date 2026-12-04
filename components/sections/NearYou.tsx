"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Navigation, Search } from "lucide-react";
import { directionsUrl } from "@/content/clinics";
import { orderUrl } from "@/lib/order-links";
import { useVisitorLocation, type VisitorLocation } from "@/lib/use-visitor-location";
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
// outside Boston see their own area right away. Without a location (outside the US, lookup failed, local dev)
// it's a "find a clinic near you" zip search instead.
export function NearYou() {
  const { status, location } = useVisitorLocation();
  const [nearby, setNearby] = useState<Nearby | null>(null);

  // Analytics: how often we can show nearby clinics vs. the zip box (location itself is never sent).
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
  return (
    <>
      <div className="mb-6 flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-primary-700">
            <MapPin className="h-4 w-4" aria-hidden />
            Near you
          </p>
          <h2 id="near-you-title" className="font-display-bolt text-balance text-2xl font-bold text-slate-900 lg:text-3xl">
            Drug testing &amp; occupational health near {location.label}
          </h2>
          <p className="mt-1 text-slate-600">
            {nearby.inArea > 0
              ? `${nearby.inArea.toLocaleString()} ${nearby.inArea === 1 ? "clinic" : "clinics"} within ${nearby.areaMiles} miles of you. `
              : ""}
            Order online. There&apos;s no payment until a representative calls you.
          </p>
        </div>
        <Link
          href="/clinic-locator"
          className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-semibold text-primary-700 hover:text-primary-800"
        >
          See all clinics near you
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

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          Location estimated from your internet connection, and not stored. Not in {location.city ?? "this area"}?
        </p>
        <ZipSearch compact />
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
      <ZipSearch />
    </div>
  );
}

/** A plain GET form, so it works even before JavaScript loads: /clinic-locator?q=02135. */
function ZipSearch({ compact = false }: { compact?: boolean }) {
  return (
    <form
      action="/clinic-locator"
      method="get"
      role="search"
      onSubmit={() => track("near-you-search")}
      className={`flex gap-2 ${compact ? "" : "w-full lg:max-w-md"}`}
    >
      <label className="relative flex-1">
        <span className="sr-only">Zip code or city</span>
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
        <input
          name="q"
          required
          placeholder="Zip code or city"
          autoComplete="postal-code"
          className={`h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-base text-slate-900 focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 sm:text-sm ${
            compact ? "sm:w-48" : ""
          }`}
        />
      </label>
      <button
        type="submit"
        className="h-11 shrink-0 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
      >
        Find clinics
      </button>
    </form>
  );
}
