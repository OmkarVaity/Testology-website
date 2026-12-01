import Link from "next/link";
import { ArrowRight, Building2, Phone, User } from "lucide-react";
import { siteConfig } from "@/content/site-config";

// Closing block for service pages, split by who's reading, the way occupational health providers do it:
// an individual books a visit; an employer sets up an account for their team.
export function ServiceCTA({
  individualTitle = "For yourself",
  individualText,
  bookLabel = "Book an appointment",
  orderLink = { href: "/order", label: "Not in the Boston area? Order online at one of 7,600+ clinics nationwide" },
}: {
  individualTitle?: string;
  individualText: string;
  bookLabel?: string;
  /** The "order online" link under the buttons; override for services only offered in Brighton. */
  orderLink?: { href: string; label: string };
}) {
  const tel = `tel:+1${siteConfig.contact.tollFree.replace(/-/g, "")}`;
  return (
    <section className="border-t border-slate-100 bg-slate-50" aria-label="Get started">
      <div className="container-wide grid gap-5 py-12 md:grid-cols-2">
        <div className="flex flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
          <User className="mb-3 h-6 w-6 text-primary-600" aria-hidden />
          <h2 className="font-display-bolt mb-2 text-xl font-semibold text-slate-900">{individualTitle}</h2>
          <p className="mb-6 text-sm text-slate-600">{individualText}</p>
          <div className="mt-auto flex flex-col gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition hover:bg-primary-700"
            >
              {bookLabel}
            </Link>
            <a
              href={tel}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-slate-200 px-5 text-sm font-semibold text-slate-700 transition hover:border-primary-300"
            >
              <Phone className="h-4 w-4 text-primary-600" aria-hidden />
              {siteConfig.contact.tollFree}
            </a>
          </div>
          <Link
            href={orderLink.href}
            className="group mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary-700 hover:text-primary-800"
          >
            {orderLink.label}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>

        <div className="flex flex-col rounded-2xl bg-slate-900 p-6 text-white shadow-sm sm:p-8">
          <Building2 className="mb-3 h-6 w-6 text-primary-400" aria-hidden />
          <h2 className="font-display-bolt mb-2 text-xl font-semibold">For your employees</h2>
          <p className="mb-6 text-sm text-slate-300">
            Set up an employer account: one invoice, a designated results contact, and a program that fits your
            policy.
          </p>
          <div className="mt-auto">
            <Link
              href="/employer-account"
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary-500 px-5 text-sm font-semibold text-white transition hover:bg-primary-400"
            >
              Set up an employer account
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
