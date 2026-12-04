// Netlify Edge Function (runs on Netlify's edge, before the site; not part of the Next.js build).
//
// GET /api/geo → the visitor's approximate location, estimated by Netlify from their IP address:
//   { "city": "Brookline", "region": "MA", "lat": 42.33, "lng": -71.12 }
// or all nulls outside the US and its territories, or when Netlify can't tell. Nothing is stored or logged.
//
// The site uses it to show "Drug testing near Brookline, MA" and to start clinic searches near the visitor,
// so people outside Boston see their own area instead of assuming we're Boston-only. Locally (next dev /
// next start) this route doesn't exist, and the site falls back to a zip code search box.

type NetlifyGeo = {
  city?: string;
  subdivision?: { code?: string; name?: string };
  country?: { code?: string; name?: string };
  latitude?: number;
  longitude?: number;
};

// Our clinic list covers the US states plus these territories.
const COVERED = new Set(["US", "PR", "VI", "GU", "MP", "AS"]);

export default function geo(_request: Request, context: { geo?: NetlifyGeo }) {
  const g = context.geo ?? {};
  const known =
    !!g.country?.code && COVERED.has(g.country.code) && typeof g.latitude === "number" && typeof g.longitude === "number";

  const body = known
    ? {
        city: g.city ?? null,
        // Territories have no state code of their own; use the territory code (e.g. "PR").
        region: (g.country!.code === "US" ? g.subdivision?.code : g.country!.code) ?? null,
        lat: g.latitude,
        lng: g.longitude,
      }
    : { city: null, region: null, lat: null, lng: null };

  return new Response(JSON.stringify(body), {
    headers: {
      "content-type": "application/json",
      // Different for every visitor: never cache it at the CDN.
      "cache-control": "private, no-store",
    },
  });
}

export const config = { path: "/api/geo" };
