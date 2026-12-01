// Launch switches. Everything is on in `next dev`.
//
// Pilot (online test ordering): the clinic locator and the /order flow are ON in production by default. To pause
// them without a code change, set the variable to "false" in Netlify's environment settings and redeploy:
//
//   NEXT_PUBLIC_FEATURE_CLINIC_LOCATOR=false   hides the clinic locator, state/city clinic pages, eScreen services
//   NEXT_PUBLIC_ORDERING_ENABLED=false         hides the online order flow (see lib/order-links.ts)
//
// Still off by default (set to "true" to launch):
//
//   NEXT_PUBLIC_FEATURE_BUY_NOW=true           "Buy now" request form on the drug catalog
//
// NEXT_PUBLIC_ values are baked in at build time, so redeploy after changing them.
const dev = process.env.NODE_ENV === "development";

export const features = {
  clinicLocator: dev || process.env.NEXT_PUBLIC_FEATURE_CLINIC_LOCATOR !== "false",
  buyNow: dev || process.env.NEXT_PUBLIC_FEATURE_BUY_NOW === "true",
} as const;
