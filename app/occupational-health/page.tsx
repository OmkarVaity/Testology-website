import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  BadgeDollarSign,
  Building2,
  CalendarClock,
  ClipboardCheck,
  Eye,
  Factory,
  FlaskConical,
  GraduationCap,
  HardHat,
  HeartPulse,
  Hospital,
  MapPin,
  Microscope,
  ShieldCheck,
  Stethoscope,
  Syringe,
  Truck,
  Users,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { ServicePageHeader } from "@/components/sections/ServicePageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { Accordion } from "@/components/ui/Accordion";
import { EmployerCredentials } from "@/components/sections/EmployerCredentials";
import { siteConfig } from "@/content/site-config";

// Hub for everything employers need: links out to each service page. Only lists services we actually provide —
// add a card here when a new one (e.g. audiograms, spirometry) is offered.

export const metadata: Metadata = {
  title: "Occupational Health Services in Boston | Testology, Inc.",
  description:
    "Occupational health for Boston-area employers: DOT and pre-employment physicals, drug and alcohol testing programs, respirator fit testing, vision and Ishihara color vision tests, vaccines, titers and TB screening. Clinic in Brighton, MA, plus on-site services.",
  alternates: { canonical: "/occupational-health" },
};

type Service = { title: string; description: string; href: string; icon: LucideIcon };

const services: Service[] = [
  {
    title: "Physicals",
    description: "DOT physicals by a certified medical examiner, plus pre-placement and annual exams.",
    href: "/physicals",
    icon: Stethoscope,
  },
  {
    title: "Drug & alcohol testing",
    description: "DOT and non-DOT urine, oral fluid, hair, and breath alcohol testing, with results you can rely on.",
    href: "/services/drug-and-alcohol-testing",
    icon: FlaskConical,
  },
  {
    title: "Respirator clearance & fit testing",
    description: "Medical clearance and qualitative or quantitative fit testing for OSHA 1910.134 compliance.",
    href: "/respiratory-fit-testing",
    icon: Wind,
  },
  {
    title: "Vision & color vision testing",
    description: "Vision tests, including Ishihara color vision testing, on their own or with a physical.",
    href: "/vision-testing",
    icon: Eye,
  },
  {
    title: "Vaccines",
    description: "Flu, Hepatitis B series, Tdap, and MMR for new hires and annual programs.",
    href: "/vaccines",
    icon: Syringe,
  },
  {
    title: "Immunity titers & TB screening",
    description: "MMR, varicella, and Hepatitis B titers, and QuantiFERON TB screening.",
    href: "/blood-profiles/immunity-panels",
    icon: ShieldCheck,
  },
  {
    title: "Blood work & health screenings",
    description: "Employment, wellness, and diagnostic blood panels drawn by certified phlebotomists.",
    href: "/blood-profiles",
    icon: Microscope,
  },
  {
    title: "Employer programs, TPA & consortium",
    description: "We run your testing program: policy setup, random pools, scheduling, and one invoice.",
    href: "/employer-solutions",
    icon: ClipboardCheck,
  },
  {
    title: "On-site & mobile services",
    description: "We come to your workplace or event for collections, including after-hours and post-accident.",
    href: "/services/mobile-drug-testing",
    icon: Truck,
  },
];

type Industry = { title: string; icon: LucideIcon; needs: string[] };

const industries: Industry[] = [
  {
    title: "Transportation & logistics",
    icon: Truck,
    needs: ["DOT physicals", "DOT drug & alcohol testing", "Random pool & consortium", "Post-accident testing"],
  },
  {
    title: "Construction & trades",
    icon: HardHat,
    needs: [
      "Pre-placement physicals",
      "Respirator clearance & fit testing",
      "Color vision tests (Ishihara)",
      "Drug screening",
      "On-site collections",
    ],
  },
  {
    title: "Healthcare & senior care",
    icon: Hospital,
    needs: ["Immunity titers", "TB screening (QuantiFERON)", "Hepatitis B, Tdap & flu vaccines", "Drug screening"],
  },
  {
    title: "Schools, childcare & municipalities",
    icon: GraduationCap,
    needs: ["Pre-employment physicals", "Drug screening", "TB screening", "Vaccines"],
  },
  {
    title: "Manufacturing & warehousing",
    icon: Factory,
    needs: ["Pre-placement physicals", "Respirator fit testing", "Random drug testing", "Annual health screenings"],
  },
  {
    title: "Staffing & growing teams",
    icon: Users,
    needs: ["Fast pre-employment drug tests", "Walk-in convenience", "Account-based billing", "Upfront pricing"],
  },
];

const reasons: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: "Upfront pricing",
    description: "Our drug testing prices are published online, so you can budget before you send anyone in.",
    icon: BadgeDollarSign,
  },
  {
    title: "Walk-ins and short waits",
    description: "Employees can walk in for urine drug tests; other services are booked so there's little waiting.",
    icon: CalendarClock,
  },
  {
    title: "One stop for the whole job",
    description: "Physical, drug test, fit test, and vaccines in one visit instead of three providers.",
    icon: HeartPulse,
  },
  {
    title: "Trusted lab network",
    description: "A Quest Preferred Site, eScreen Top Site, and LabCorp Collection Site.",
    icon: ShieldCheck,
  },
];

const steps = [
  {
    title: "Tell us what you need",
    description: "The services, DOT or non-DOT, roughly how many employees, and who should receive results.",
  },
  {
    title: "We set up your account",
    description: "Your services, billing, and authorization details, usually within a few business days.",
  },
  {
    title: "Your people come in, or we come to you",
    description: "Employees visit our Brighton clinic, or we collect on-site at your workplace.",
  },
  {
    title: "Results to your designated contact",
    description: "Results and records go to the person you choose, with one invoice for the account.",
  },
];

const faqs = [
  {
    question: "What is occupational health?",
    answer:
      "Occupational health is the care that keeps employees safe, healthy, and compliant on the job: physicals before hiring or for regulated roles, drug and alcohol testing, respirator clearance and fit testing, vaccines and immunity checks, and the programs that tie them together.",
  },
  {
    question: "Do you work with small businesses?",
    answer:
      "Yes. We work with companies of every size, from owner-operators who need a DOT consortium to employers with ongoing hiring and random testing programs.",
  },
  {
    question: "Can employees walk in, or do they need an appointment?",
    answer: `Employees can walk in for urine drug tests (last walk-in 5:30 PM weekdays, 1:30 PM Saturday). Physicals, fit tests, vaccines, and blood work are by appointment, so call ${siteConfig.contact.tollFree} or book online.`,
  },
  {
    question: "Can you come to our workplace?",
    answer:
      "Yes. We offer on-site and mobile collections, including after-hours, post-accident, and reasonable-suspicion testing, and on-site testing for group events.",
  },
  {
    question: "How does billing work for employers?",
    answer:
      "With an employer account, services are billed to your company on one invoice, so employees don't have to pay at the visit.",
  },
];

export default function OccupationalHealthPage() {
  return (
    <>
      <ServicePageHeader
        eyebrow="For employers & their teams"
        title="Occupational health services"
        tagline="Physicals, testing, vaccines & compliance under one roof"
        intro="Keep your workforce safe, healthy, and compliant. From pre-employment physicals and DOT exams to drug testing programs, respirator fit testing, and vaccines, Testology handles your employee health requirements from one clinic in Brighton, MA, or on-site at your workplace."
        image="https://images.pexels.com/photos/8487784/pexels-photo-8487784.jpeg?auto=compress&cs=tinysrgb&w=1200"
        iconName="Building2"
        color="from-teal-500 to-emerald-600"
      />

      {/* Services */}
      <section className="container-wide py-10 sm:py-14" aria-labelledby="oh-services">
        <h2 id="oh-services" className="font-display-bolt mb-2 text-2xl font-semibold text-slate-900">
          Our occupational health services
        </h2>
        <p className="mb-8 max-w-2xl text-slate-600">
          Everything your employees need to start work and stay compliant.
        </p>
        {/* Phones: compact rows (icon left, whole card is the link). Larger screens: full cards. */}
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <Reveal key={service.href + service.title} delay={(index % 3) * 80}>
                <Link
                  href={service.href}
                  className="card-hover group flex h-full items-start gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:flex-col sm:items-stretch sm:gap-0 sm:p-6"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 sm:mb-4 sm:h-12 sm:w-12">
                    <Icon className="h-5 w-5 text-primary-600 sm:h-6 sm:w-6" aria-hidden />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <h3 className="font-display-bolt mb-1 flex items-center justify-between gap-2 text-base font-semibold text-slate-900 group-hover:text-primary-700 sm:mb-1.5">
                      {service.title}
                      <ArrowRight className="h-4 w-4 shrink-0 text-primary-600 sm:hidden" aria-hidden />
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-500 sm:mb-4">{service.description}</p>
                    <span className="mt-auto hidden items-center gap-1 text-sm font-semibold text-primary-700 sm:inline-flex">
                      Learn more
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Industries */}
      <section id="industries" className="scroll-mt-24 border-y border-slate-100 bg-slate-50" aria-labelledby="oh-industries">
        <div className="container-wide py-10 sm:py-14">
          <h2 id="oh-industries" className="font-display-bolt mb-2 text-2xl font-semibold text-slate-900">
            Industries we serve
          </h2>
          <p className="mb-8 max-w-2xl text-slate-600">
            Every industry has its own requirements. Here&apos;s what employers in each one typically set up with
            us. We&apos;ll tailor a program to your exact policy.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {industries.map((industry, index) => {
              const Icon = industry.icon;
              return (
                <Reveal key={industry.title} delay={(index % 3) * 80}>
                  <div className="h-full rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
                    <div className="mb-3 flex items-center gap-3 sm:mb-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-600">
                        <Icon className="h-5 w-5 text-white" aria-hidden />
                      </div>
                      <h3 className="font-display-bolt text-base font-semibold text-slate-900">{industry.title}</h3>
                    </div>
                    <ul className="space-y-2">
                      {industry.needs.map((need) => (
                        <li key={need} className="flex items-start gap-2 text-sm text-slate-600">
                          <ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden />
                          {need}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <div className="mt-8">
            <Link
              href="/employer-account"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary-600 px-6 text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition hover:bg-primary-700"
            >
              Set up a program for your team
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* How it works for employers */}
      <section className="container-wide py-10 sm:py-14" aria-labelledby="oh-steps">
        <h2 id="oh-steps" className="font-display-bolt mb-8 text-2xl font-semibold text-slate-900">
          How it works for employers
        </h2>
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-primary-50 text-sm font-bold text-primary-700">
                {index + 1}
              </span>
              <h3 className="font-display-bolt mb-1.5 text-base font-semibold text-slate-900">{step.title}</h3>
              <p className="text-sm leading-relaxed text-slate-500">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Why Testology */}
      <section className="container-wide pb-10 sm:pb-14" aria-labelledby="oh-why">
        <h2 id="oh-why" className="font-display-bolt mb-8 text-2xl font-semibold text-slate-900">
          Why employers choose Testology
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason) => {
            const Icon = reason.icon;
            return (
              <div key={reason.title} className="rounded-2xl bg-primary-50/60 p-6">
                <Icon className="mb-3 h-6 w-6 text-primary-700" aria-hidden />
                <h3 className="font-display-bolt mb-1.5 text-base font-semibold text-slate-900">{reason.title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">{reason.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <EmployerCredentials className="mb-14" />

      {/* FAQ */}
      <section className="container-wide pb-10 sm:pb-14" aria-labelledby="oh-faq">
        <h2 id="oh-faq" className="font-display-bolt mb-6 text-2xl font-semibold text-slate-900">
          Frequently asked questions
        </h2>
        <Accordion items={faqs} />
      </section>

      {/* Call to action */}
      <section className="border-t border-slate-100 bg-slate-900 text-white">
        <div className="container-wide flex flex-col gap-6 py-12 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display-bolt mb-2 text-2xl font-semibold">Let&apos;s set up your program</h2>
            <p className="max-w-xl text-slate-300">
              Tell us what your team needs and we&apos;ll put together the right services, schedule, and billing.
            </p>
            <p className="mt-3 flex items-center gap-2 text-sm text-slate-400">
              <MapPin className="h-4 w-4" aria-hidden />
              {siteConfig.location.line1}, {siteConfig.location.line2}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/employer-account"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary-500 px-6 text-sm font-semibold text-white transition hover:bg-primary-400"
            >
              <Building2 className="h-4 w-4" aria-hidden />
              Set up an employer account
            </Link>
            <a
              href={`tel:+1${siteConfig.contact.tollFree.replace(/-/g, "")}`}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-600 px-6 text-sm font-semibold text-white transition hover:border-slate-400"
            >
              Call {siteConfig.contact.tollFree}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
