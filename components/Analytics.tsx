"use client";

import { useEffect } from "react";
import Script from "next/script";
import { track } from "@/lib/analytics";

// Umami Cloud analytics. Turned on by setting NEXT_PUBLIC_UMAMI_WEBSITE_ID (from Umami: Settings → Websites →
// your site → Website ID) in Netlify's environment variables and redeploying. Not loaded in development.
//
//   data-domains           only count visits on the live site (never localhost or Netlify preview URLs)
//   data-exclude-search    drop "?…" from tracked URLs, so searches like ?q=02135 and order links aren't recorded
const WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const SCRIPT_URL = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL ?? "https://cloud.umami.is/script.js";
const ENABLED = !!WEBSITE_ID && process.env.NODE_ENV === "production";

export function Analytics() {
  // Phone and email clicks anywhere on the site (header, footer, contact cards, Call bar…), without tagging
  // every link by hand. Only the page path is recorded, never the number or address.
  useEffect(() => {
    if (!ENABLED) return;
    function onClick(e: MouseEvent) {
      const link = (e.target as Element | null)?.closest?.("a[href^='tel:'], a[href^='mailto:']");
      if (!link) return;
      const page = window.location.pathname;
      track(link.getAttribute("href")!.startsWith("tel:") ? "call-click" : "email-click", { page });
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  if (!ENABLED) return null;
  return (
    <Script
      src={SCRIPT_URL}
      data-website-id={WEBSITE_ID}
      data-domains="www.testology.org,testology.org"
      data-exclude-search="true"
      strategy="afterInteractive"
    />
  );
}
