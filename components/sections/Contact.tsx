"use client";

import { motion } from "framer-motion";
import { MapPin, Clock, Phone, Mail } from "lucide-react";
import { siteConfig } from "@/content/site-config";
import { ContactForm } from "./ContactForm";

// A line is plain text, or a label + value that's a tap-to-call / tap-to-email link (what phone users expect).
type Line = string | { label?: string; value: string; href: string };

const tel = (number: string) => `tel:+1${number.replace(/-/g, "")}`;

/** `asPage`: on /contact the heading is the page's h1; on the homepage it's a section h2. */
export function Contact({ asPage = false }: { asPage?: boolean } = {}) {
  const Heading = asPage ? "h1" : "h2";
  const contactInfo: { icon: typeof MapPin; title: string; lines: Line[] }[] = [
    {
      icon: MapPin,
      title: "Brighton Clinic",
      lines: [siteConfig.location.name, siteConfig.location.line1, siteConfig.location.line2],
    },
    {
      icon: Clock,
      title: "Opening Hours",
      lines: [siteConfig.hours.weekday, `Saturday: ${siteConfig.hours.saturday}`, siteConfig.hours.lastWalkIn],
    },
    {
      icon: Phone,
      title: "Phone",
      lines: [
        { label: "Toll-Free", value: siteConfig.contact.tollFree, href: tel(siteConfig.contact.tollFree) },
        { label: "Direct", value: siteConfig.contact.direct, href: tel(siteConfig.contact.direct) },
        {
          label: "24hr Emergency",
          value: siteConfig.contact.emergencyDispatch,
          href: tel(siteConfig.contact.emergencyDispatch),
        },
      ],
    },
    {
      icon: Mail,
      title: "Email",
      lines: [{ value: siteConfig.contact.examsEmail, href: `mailto:${siteConfig.contact.examsEmail}` }],
    },
  ];

  return (
    <section id="contact" className="relative bg-gradient-to-b from-slate-50 to-white py-14 sm:py-20 lg:py-28">
      <div className="container-wide">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-8 max-w-2xl text-center sm:mb-14"
        >
          <span className="mb-4 inline-block rounded-full bg-primary-50 px-4 py-1.5 text-sm font-semibold text-primary-700">
            Get In Touch
          </span>
          <Heading className="font-display-bolt text-balance mb-4 text-3xl font-bold text-slate-900 lg:text-5xl">
            Contact & Location
          </Heading>
          <p className="text-base text-slate-600 sm:text-lg">
            Fill out the form and we&apos;ll get back to you shortly. Walk-ins welcome for urine
            drug tests.
          </p>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-5">
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:col-span-2">
            {contactInfo.map((info, i) => {
              const Icon = info.icon;
              return (
                <motion.div
                  key={info.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="card-hover flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:block sm:p-6"
                >
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary-50 sm:mb-4 sm:h-12 sm:w-12">
                    <Icon className="h-5 w-5 text-primary-600 sm:h-6 sm:w-6" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display-bolt mb-1 text-base font-semibold text-slate-900 sm:mb-2">
                      {info.title}
                    </h3>
                    <div className="space-y-0.5">
                      {info.lines.map((line) =>
                        typeof line === "string" ? (
                          <p key={line} className="text-sm text-slate-500">
                            {line}
                          </p>
                        ) : (
                          // Each number gets its own full-height row, so it's easy to tap on a phone.
                          <a
                            key={line.href}
                            href={line.href}
                            className="flex min-h-10 flex-wrap items-center gap-x-1 text-sm lg:min-h-0 text-slate-500 hover:text-primary-700"
                          >
                            {line.label && <span>{line.label}:</span>}
                            <span className="font-semibold text-primary-700 underline decoration-primary-200 underline-offset-2">
                              {line.value}
                            </span>
                          </a>
                        ),
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-3xl border border-slate-100 bg-white p-5 shadow-xl sm:p-8 lg:col-span-3 lg:p-10"
          >
            <ContactForm />
          </motion.div>
        </div>
      </div>
    </section>
  );
}