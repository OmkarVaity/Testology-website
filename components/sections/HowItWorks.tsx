"use client";

import { motion } from "framer-motion";
import { ClipboardCheck, CalendarClock, Stethoscope, FileText } from "lucide-react";

const steps = [
  {
    icon: CalendarClock,
    title: "Book or Walk In",
    desc: "Walk in for urine drug tests (last walk-in 5:30 PM weekdays, 1:30 PM Saturday). Physicals, fit tests, vaccines, and blood work are by appointment.",
  },
  {
    icon: ClipboardCheck,
    title: "Check In",
    desc: "Bring a photo ID, plus your employer's authorization form if your employer sent you. Our front desk gets you set up quickly.",
  },
  {
    icon: Stethoscope,
    title: "Your Visit",
    desc: "Certified staff perform your physical, test, fit test, or vaccine, with chain-of-custody procedures for every drug test.",
  },
  {
    icon: FileText,
    title: "Your Results",
    desc: "Sent by your employer? Results go directly to them. Testing on your own? We email your results to you.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative bg-white py-14 sm:py-20 lg:py-28">
      <div className="container-wide">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-8 max-w-2xl text-center sm:mb-16"
        >
          <span className="mb-4 inline-block rounded-full bg-primary-50 px-4 py-1.5 text-sm font-semibold text-primary-700">
            Simple Process
          </span>
          <h2 className="font-display-bolt text-balance mb-4 text-3xl font-bold text-slate-900 lg:text-5xl">
            How It Works
          </h2>
          <p className="text-base text-slate-600 sm:text-lg">
            Physicals, drug tests, fit tests, and vaccines, in four simple steps.
          </p>
        </motion.div>

        <div className="relative">
          <div className="absolute left-0 right-0 top-16 hidden h-0.5 bg-gradient-to-r from-transparent via-primary-200 to-transparent lg:block" />

          {/* Phones: a numbered list (icon left, text right). Larger screens: centered steps. */}
          <div className="grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4 lg:gap-4">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.15 }}
                  className="relative flex items-start gap-5 text-left sm:flex-col sm:items-center sm:gap-0 sm:text-center"
                >
                  <div className="relative mt-2 flex-shrink-0 sm:mb-6 sm:mt-0">
                    <div className="group flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-primary-200 bg-white shadow-lg shadow-primary-500/10 transition-all duration-300 hover:border-primary-400 hover:shadow-primary-500/20 sm:h-16 sm:w-16 lg:h-20 lg:w-20">
                      <Icon className="h-7 w-7 text-primary-600 transition-transform group-hover:scale-110 sm:h-8 sm:w-8 lg:h-9 lg:w-9" />
                    </div>
                    <span className="absolute -right-2.5 -top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 text-sm font-bold text-white shadow-md sm:-right-3 sm:-top-3 sm:h-8 sm:w-8">
                      {i + 1}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display-bolt mb-1 text-lg font-semibold text-slate-900 sm:mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-500 sm:max-w-xs">{step.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}