import type { Metadata } from "next";
import { CheckCircle2, ClipboardCheck, FileText, Receipt, UserCheck } from "lucide-react";
import { ServicePageHeader } from "@/components/sections/ServicePageHeader";
import { EmployerAccountForm } from "@/components/sections/EmployerAccountForm";
import { EmployerCredentials } from "@/components/sections/EmployerCredentials";
import { siteConfig } from "@/content/site-config";

export const metadata: Metadata = {
  title: "Set Up an Employer Account | Testology, Inc.",
  description:
    "Open an employer account with Testology for pre-employment and DOT physicals, drug and alcohol testing, respirator fit testing, vaccines and titers, with one invoice for your company.",
  alternates: { canonical: "/employer-account" },
};

const benefits = [
  {
    icon: Receipt,
    title: "One account, one invoice",
    text: "Services are billed to your company, so employees don't pay at the visit.",
  },
  {
    icon: UserCheck,
    title: "A designated results contact",
    text: "Results and records go to the person you choose at your company.",
  },
  {
    icon: ClipboardCheck,
    title: "A program that fits your policy",
    text: "DOT or non-DOT, pre-employment, random, and post-accident testing, plus physicals and vaccines.",
  },
  {
    icon: FileText,
    title: "Help running it, if you want it",
    text: "As a TPA and DOT consortium, we can manage random pools, scheduling, and compliance records.",
  },
];

const nextSteps = [
  "Tell us about your company and the services you need.",
  "We contact you to confirm your services, pricing, and billing.",
  "Your account is set up, usually within a few business days, and your employees can start coming in.",
];

export default function EmployerAccountPage() {
  return (
    <>
      <ServicePageHeader
        eyebrow="For employers"
        title="Set up an employer account"
        tagline="Physicals, testing & vaccines for your team, billed to one account"
        intro="Send employees for pre-employment, DOT, and random testing, physicals, fit tests, and vaccines without them paying at the visit. Tell us what you need and we'll set up your account."
        image="https://images.pexels.com/photos/8488030/pexels-photo-8488030.jpeg?auto=compress&cs=tinysrgb&w=1200"
        iconName="Building2"
        color="from-blue-500 to-sky-600"
      />

      <section className="container-wide pb-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.25fr]">
          <div>
            <h2 className="font-display-bolt mb-5 text-2xl font-semibold text-slate-900">What you get</h2>
            <ul className="mb-10 space-y-5">
              {benefits.map((benefit) => (
                <li key={benefit.title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                    <benefit.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-semibold text-slate-900">{benefit.title}</span>
                    <span className="block text-sm text-slate-600">{benefit.text}</span>
                  </span>
                </li>
              ))}
            </ul>

            <h2 className="font-display-bolt mb-4 text-xl font-semibold text-slate-900">What happens next</h2>
            <ol className="mb-8 space-y-3">
              {nextSteps.map((step, i) => (
                <li key={step} className="flex gap-3 text-sm text-slate-600">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>

            <p className="flex gap-2 text-sm text-slate-500">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden />
              <span>
                Rather talk it through? Call{" "}
                <a href={`tel:+1${siteConfig.contact.tollFree.replace(/-/g, "")}`} className="font-semibold text-primary-700 hover:underline">
                  {siteConfig.contact.tollFree}
                </a>{" "}
                or email{" "}
                <a href={`mailto:${siteConfig.contact.examsEmail}`} className="font-semibold text-primary-700 hover:underline">
                  {siteConfig.contact.examsEmail}
                </a>
                .
              </span>
            </p>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-display-bolt mb-1 text-xl font-semibold text-slate-900">Employer account request</h2>
            <p className="mb-6 text-sm text-slate-500">Takes about 2 minutes. Fields marked * are required.</p>
            <EmployerAccountForm />
          </div>
        </div>
      </section>

      <EmployerCredentials />
    </>
  );
}
