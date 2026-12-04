// Visitor analytics via Umami (cookie-free, no personal data). The script loads only in production builds where
// NEXT_PUBLIC_UMAMI_WEBSITE_ID is set (see components/Analytics.tsx), so until then — and in development —
// track() does nothing.
//
// Rules for events: never send names, emails, phone numbers, zip codes, clinic addresses or anything a visitor
// typed. Counts, step names and multiple-choice answers only.

type EventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: { track: (event: string, data?: EventData) => void };
  }
}

/** Names of the custom events, in one place so the Umami dashboard stays tidy. */
export type AnalyticsEvent =
  // One name per step, so Umami's Funnel report (which matches on event name) can show where people drop out.
  | "order-step-tests"
  | "order-step-clinic"
  | "order-step-details"
  | "order-step-review"
  | "order-submitted" // { tests, ordering_for, heard_about, brighton_only }
  | "order-error" // { status }
  | "contact-submitted"
  | "employer-account-submitted" // { program, size }
  | "lab-partnership-submitted"
  | "near-you" // { result: "location" | "no-location" }
  | "near-you-order-click"
  | "near-you-search"
  | "near-you-exact-location"
  | "call-click" // { page }
  | "email-click"; // { page }

// The Umami script loads just after the page, so events fired on page load (e.g. the first order step) are
// held briefly and sent once it's ready, instead of being lost. Given up after ~15 s, or when analytics is off.
const queue: [AnalyticsEvent, EventData | undefined][] = [];
let flushTimer: ReturnType<typeof setInterval> | null = null;

function send(event: AnalyticsEvent, data?: EventData) {
  try {
    window.umami?.track(event, data);
  } catch {
    // Analytics must never break the page.
  }
}

export function track(event: AnalyticsEvent, data?: EventData): void {
  if (typeof window === "undefined" || !process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID) return;
  if (window.umami) return send(event, data);

  queue.push([event, data]);
  if (flushTimer) return;
  let tries = 0;
  flushTimer = setInterval(() => {
    tries += 1;
    if (window.umami || tries > 30) {
      clearInterval(flushTimer!);
      flushTimer = null;
      for (const [e, d] of queue.splice(0)) send(e, d);
    }
  }, 500);
}
