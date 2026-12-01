// Kept separate from lib/ordering.ts so pages that only link into the order flow (locator, map, directory)
// don't pull the order schema and zod into their bundles.

/**
 * Shows the /order flow and "Order" entry points across the site. Pilot: on everywhere, with orders sent to the
 * team inbox as requests (see app/api/orders/route.ts). Set NEXT_PUBLIC_ORDERING_ENABLED=false to pause it.
 */
export const ORDERING_ENABLED =
  process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_ORDERING_ENABLED !== "false";

/** Link into the order flow with a clinic, test and/or panel preselected. */
export function orderUrl({ clinicId, serviceId, panelCode }: { clinicId?: string; serviceId?: string; panelCode?: string } = {}): string {
  const params = new URLSearchParams();
  if (serviceId) params.set("service", serviceId);
  if (serviceId && panelCode) params.set("panel", panelCode);
  if (clinicId) params.set("clinic", clinicId);
  const qs = params.toString();
  return qs ? `/order?${qs}` : "/order";
}
