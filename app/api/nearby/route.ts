import { NextResponse } from "next/server";
import { getAllClinics } from "@/lib/clinic-directory";
import { haversineMiles } from "@/lib/geo";
import { features } from "@/lib/features";

// POST /api/nearby { lat, lng } → the closest clinics to a point, for the homepage "near you" section.
// The point comes in the request body (never the URL), so a visitor's location doesn't end up in logs, history
// or shared links. Computed here so the homepage doesn't have to download the full 7,600-clinic list.

const SHOW = 3;
const AREA_MILES = 25;
/** Our own clinic goes first whenever it's within this distance, even if another clinic is a bit closer. */
const PIN_TESTOLOGY_MILES = 30;

export async function POST(request: Request) {
  if (!features.clinicLocator) return NextResponse.json({ error: "Not available" }, { status: 404 });

  let body: { lat?: unknown; lng?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { lat, lng } = body;
  if (typeof lat !== "number" || typeof lng !== "number" || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return NextResponse.json({ error: "Invalid location" }, { status: 400 });
  }

  const origin = { lat, lng };
  const ranked = getAllClinics()
    .filter((c) => c.lat !== null && c.lng !== null)
    .map((clinic) => ({ clinic, miles: haversineMiles(origin, { lat: clinic.lat!, lng: clinic.lng! }) }))
    .sort((a, b) => a.miles - b.miles);

  const testology = ranked.find((r) => r.clinic.featured && r.miles <= PIN_TESTOLOGY_MILES);
  const nearest = testology ? [testology, ...ranked.filter((r) => r !== testology)] : ranked;

  return NextResponse.json(
    {
      inArea: ranked.filter((r) => r.miles <= AREA_MILES).length,
      areaMiles: AREA_MILES,
      clinics: nearest.slice(0, SHOW).map(({ clinic, miles }) => ({
        id: clinic.id,
        name: clinic.name,
        address: clinic.address,
        city: clinic.city,
        state: clinic.state,
        zip: clinic.zip,
        phone: clinic.phone,
        featured: !!clinic.featured,
        miles: Math.round(miles * 10) / 10,
      })),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
