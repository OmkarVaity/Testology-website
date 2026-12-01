// Spam protection shared by every website form. Three cheap layers:
//
//   1. Honeypot — a hidden "fax" field people never see but form-filling bots do. Filled in = bot.
//   2. Speed — the browser sends how long the form was open (`_elapsed`, in ms). Real people take more than a
//      few seconds; scripts post instantly or skip the page entirely (no `_elapsed` at all).
//   3. Rate limits — at most a handful of submissions per connection (IP) per hour, plus a per-address cap on
//      customer confirmation emails so nobody can use our forms to flood someone else's inbox.
//
// Bots caught by 1 or 2 get a fake "success" (so they don't retry and learn nothing); rate-limited people get a
// friendly 429 with our phone number.
//
// Limits are kept in memory, so they're per server instance: on Netlify several instances can run at once and
// they reset on a cold start. That's fine for stopping bursts from one source, which is the realistic risk here;
// a shared store (or a CAPTCHA such as Cloudflare Turnstile) would be the next step if abuse ever gets past it.
import { NextResponse } from "next/server";
import { siteConfig } from "@/content/site-config";

const HOUR = 60 * 60 * 1000;
const MIN_FILL_MS = 3000;

/** Default: 5 submissions per form, per connection, per hour. */
const FORM_LIMIT = { limit: 5, windowMs: HOUR };

const hits = new Map<string, number[]>();

/** True if this key is still under `limit` hits in the last `windowMs`; records the hit when it is. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  // Keep memory bounded on a long-lived instance.
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (times.every((t) => now - t >= HOUR * 24)) hits.delete(k);
  }
  return true;
}

/** The visitor's IP: Netlify's own header first, then the standard proxy header. */
export function clientIp(request: Request): string {
  return (
    request.headers.get("x-nf-client-connection-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}

/** Honeypot filled in, or the form was "filled" faster than a person could. */
export function looksLikeBot(body: unknown): boolean {
  const raw = (body ?? {}) as { fax?: unknown; _elapsed?: unknown };
  if (typeof raw.fax === "string" && raw.fax.trim() !== "") return true;
  return typeof raw._elapsed !== "number" || raw._elapsed < MIN_FILL_MS;
}

/**
 * Run at the top of a form route, after reading the JSON body. Returns a response to send straight back
 * (fake success for bots, 429 when rate-limited), or null to carry on.
 */
export function guardForm(
  request: Request,
  body: unknown,
  { form, botResponse = { status: "success" } }: { form: string; botResponse?: Record<string, unknown> },
): NextResponse | null {
  if (looksLikeBot(body)) return NextResponse.json(botResponse);
  if (!rateLimit(`${form}:${clientIp(request)}`, FORM_LIMIT.limit, FORM_LIMIT.windowMs)) {
    return NextResponse.json(
      {
        error: `We've received several requests from your connection in the last hour. Please try again later, or call us at ${siteConfig.contact.tollFree}.`,
      },
      { status: 429 },
    );
  }
  return null;
}

/** At most 3 confirmation emails to the same address per hour. */
export function mayEmailCustomer(email: string): boolean {
  return rateLimit(`confirm:${email.trim().toLowerCase()}`, 3, HOUR);
}
