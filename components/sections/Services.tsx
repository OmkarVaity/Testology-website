"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  FlaskConical,
  Truck,
  Stethoscope,
  ShieldCheck,
  Syringe,
  Wind,
  Calendar,
  Building2,
  Eye,
} from "lucide-react";

// Main grid: occupational health and testing, the services employers come to us for.
const services = [
  {
    href: "/physicals",
    icon: Stethoscope,
    title: "Physicals",
    shortDesc: "DOT physicals by a certified medical examiner, plus pre-employment and annual exams.",
    color: "from-emerald-500 to-green-600",
  },
  {
    href: "/services/drug-and-alcohol-testing",
    icon: FlaskConical,
    title: "Drug & Alcohol Testing",
    shortDesc: "Urine, oral fluid, hair, and breath alcohol testing, walk-in or as part of your program.",
    color: "from-teal-500 to-cyan-600",
  },
  {
    href: "/dot-testing",
    icon: Truck,
    title: "DOT Testing",
    shortDesc: "Full DOT-compliant drug and alcohol testing for FMCSA, FAA, FRA, FTA, PHMSA & USCG.",
    color: "from-blue-500 to-indigo-600",
  },
  {
    href: "/respiratory-fit-testing",
    icon: Wind,
    title: "Respirator Fit Testing",
    shortDesc: "Medical clearance and OSHA 1910.134 fit testing for employees who wear respirators.",
    color: "from-sky-500 to-blue-600",
  },
  {
    href: "/vision-testing",
    icon: Eye,
    title: "Vision Testing",
    shortDesc: "Vision tests, including Ishihara color vision testing, on their own or with a physical.",
    color: "from-indigo-500 to-violet-600",
  },
  {
    href: "/vaccines",
    icon: Syringe,
    title: "Vaccines",
    shortDesc: "Flu, Hepatitis B, Tdap, and MMR for new hires, healthcare staff, and annual programs.",
    color: "from-amber-500 to-orange-600",
  },
  {
    href: "/blood-profiles/immunity-panels",
    icon: ShieldCheck,
    title: "Immunity Titers & TB",
    shortDesc: "MMR, varicella, and Hepatitis B titers, and QuantiFERON TB screening.",
    color: "from-rose-500 to-red-600",
  },
  {
    href: "/employer-solutions",
    icon: Building2,
    title: "Employer Programs",
    shortDesc: "TPA, DOT consortium, and random pool management for businesses of all sizes.",
    color: "from-blue-500 to-sky-600",
  },
  {
    href: "/services/mobile-drug-testing",
    icon: Calendar,
    title: "On-Site & Event Testing",
    shortDesc: "We come to your workplace or event, including after-hours and post-accident.",
    color: "from-teal-500 to-emerald-600",
  },
];

// Everything else we offer: still one click away, without crowding the main grid.
const otherServices = [
  { href: "/blood-profiles", label: "Blood Profiles" },
  { href: "/mobile-phlebotomy", label: "Mobile Phlebotomy" },
  { href: "/event-drug-testing", label: "Event Drug Testing" },
  { href: "/paramedical-services", label: "Paramedical Services" },
  { href: "/genetic-testing", label: "Genetic Testing" },
  // No dedicated page yet; prenatal genetic screening overlaps, so it goes to Genetic Testing for now.
  { href: "/genetic-testing", label: "MOMS Program" },
  { href: "/testology-labs", label: "Testology Labs" },
];

export function Services() {
  return (
    <section id="services" className="relative bg-white py-14 sm:py-20 lg:py-28">
      <div className="section-glow absolute inset-0" />
      <div className="container-wide relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-8 max-w-2xl text-center sm:mb-14"
        >
          <span className="mb-4 inline-block rounded-full bg-primary-50 px-4 py-1.5 text-sm font-semibold text-primary-700">
            Our Services
          </span>
          <h2 className="font-display-bolt text-balance mb-4 text-3xl font-bold text-slate-900 lg:text-5xl">
            Occupational Health &amp; Testing
          </h2>
          <p className="text-base text-slate-600 sm:text-lg">
            Everything employers and their teams need, from pre-employment physicals and drug testing to
            fit testing, vaccines, and immunity checks: at our Brighton clinic, 7,600+ clinics nationwide, or
            on-site.
          </p>
        </motion.div>

        {/* 9 cards: a full 3 x 3 grid on desktop. */}
        {/* Phones: compact rows (icon left, whole card is the link). Larger screens: the full cards. */}
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {services.map((service, i) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.href + service.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}
              >
                <Link
                  href={service.href}
                  className="card-hover group relative flex h-full items-start gap-4 overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 sm:block sm:p-6"
                >
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${service.color} opacity-0 transition-opacity duration-300 group-hover:opacity-5`}
                  />
                  <div
                    className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${service.color} shadow-lg transition-transform group-hover:rotate-3 group-hover:scale-110 sm:mb-4 sm:h-14 sm:w-14 sm:rounded-2xl`}
                  >
                    <Icon className="h-5 w-5 text-white sm:h-7 sm:w-7" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display-bolt mb-1 flex items-center justify-between gap-2 text-base font-semibold text-slate-900 transition-colors group-hover:text-primary-700 sm:mb-2 sm:text-lg">
                      {service.title}
                      <ArrowRight className="h-4 w-4 flex-shrink-0 text-primary-600 sm:hidden" aria-hidden />
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-500 sm:mb-4">
                      {service.shortDesc}
                    </p>
                    <span className="hidden items-center gap-1.5 text-sm font-semibold text-primary-600 transition-colors group-hover:text-primary-700 sm:inline-flex">
                      Learn more
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col items-center gap-6">
          <Link
            href="/occupational-health"
            className="group inline-flex min-h-11 items-center gap-1.5 text-base font-semibold text-primary-700 hover:text-primary-800"
          >
            See all occupational health services
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>

          <nav aria-label="Other services" className="w-full rounded-2xl border border-slate-100 bg-slate-50/70 p-5 text-center">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Also available</h3>
            <ul className="flex flex-wrap justify-center gap-2">
              {otherServices.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-10 items-center rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:border-primary-300 hover:text-primary-700"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </section>
  );
}