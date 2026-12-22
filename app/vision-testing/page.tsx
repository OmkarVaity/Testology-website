import type { Metadata } from "next";
import { ServicePageHeader } from "@/components/sections/ServicePageHeader";
import { ServiceAtAGlance } from "@/components/sections/ServiceAtAGlance";
import { ServiceCTA } from "@/components/sections/ServiceCTA";
import { Reveal } from "@/components/ui/Reveal";
import { Accordion } from "@/components/ui/Accordion";

export const metadata: Metadata = {
  title: "Vision & Ishihara Color Vision Testing | Testology, Inc.",
  description:
    "Vision tests, including Ishihara color vision testing, for employment and pre-placement requirements at our Brighton, MA clinic.",
  alternates: { canonical: "/vision-testing" },
};

const tests = [
  {
    title: "Ishihara color vision test",
    description:
      "A series of plates made of colored dots, each hiding a number. Reading them correctly confirms normal color vision; misreading certain plates points to a red-green color vision deficiency.",
  },
  {
    title: "Vision as part of a physical",
    description:
      "DOT and employment physicals include a vision check. If you need a physical, the vision test is done in the same visit.",
  },
];

const roles = [
  "Electricians and electrical trades (color-coded wiring)",
  "Transportation and commercial driving (signals and warning lights)",
  "Rail, transit, aviation, and maritime roles",
  "Police, fire, and emergency services",
  "Manufacturing, quality control, and lab work",
];

const faqs = [
  {
    question: "What is the Ishihara test?",
    answer:
      "It's the most widely used screening test for color vision. You look at a series of circles made of colored dots and say the number you see in each. People with a red-green color vision deficiency see different numbers, or none, on certain plates.",
  },
  {
    question: "How long does it take?",
    answer: "The Ishihara screening itself only takes a few minutes.",
  },
  {
    question: "Should I wear my glasses or contacts?",
    answer:
      "Yes, wear your usual glasses or contact lenses. Avoid tinted or colored lenses, since they change how colors look and can affect the result.",
  },
  {
    question: "Will the Ishihara test meet my employer's or licensing body's requirement?",
    answer:
      "It's the standard color vision screen many employers ask for, but some licensing programs specify their own approved test. Check what your employer or program accepts, or tell us and we'll help you confirm before your visit.",
  },
];

export default function VisionTestingPage() {
  return (
    <>
      <ServicePageHeader
        eyebrow="Pre-placement & employment"
        title="Vision testing"
        tagline="Including Ishihara color vision testing"
        intro="Many jobs require proof that you can see clearly and tell colors apart. We provide vision tests, including the Ishihara color vision test, on their own or as part of a pre-employment or DOT physical."
        image="https://images.pexels.com/photos/5996745/pexels-photo-5996745.jpeg?auto=compress&cs=tinysrgb&w=1200"
        iconName="Eye"
        color="from-indigo-500 to-violet-600"
      />

      <ServiceAtAGlance
        whoNeedsIt={[
          "New hires in roles where telling colors apart matters for safety",
          "Employees whose employer or licensing program requires a color vision screen",
          "Anyone completing a pre-employment or DOT physical (vision is included)",
        ]}
        facts={[
          { label: "Visit", value: "By appointment, on its own or with a physical" },
          { label: "Color vision test", value: "Ishihara plates" },
          { label: "Takes", value: "A few minutes for the color vision screen" },
          { label: "What to bring", value: "Photo ID, and your usual glasses or contacts (no tinted lenses)" },
        ]}
      />

      <section className="container-wide py-10 sm:py-14">
        <h2 className="font-display-bolt mb-6 text-xl font-semibold text-slate-900">Tests we provide</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {tests.map((test, index) => (
            <Reveal key={test.title} delay={index * 80}>
              <div className="card-hover h-full rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <h3 className="font-display-bolt mb-1.5 text-base font-semibold text-slate-900">{test.title}</h3>
                <p className="text-sm text-slate-500">{test.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-wide pb-10 sm:pb-14">
        <h2 className="font-display-bolt mb-2 text-xl font-semibold text-slate-900">
          Roles that often require a color vision test
        </h2>
        <p className="mb-5 max-w-xl text-sm text-slate-500">
          Requirements vary by employer and license, so always check what yours asks for.
        </p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {roles.map((role) => (
            <li key={role} className="flex gap-2 text-sm text-slate-700">
              <span className="text-primary-600" aria-hidden>
                &rarr;
              </span>
              {role}
            </li>
          ))}
        </ul>
      </section>

      <section className="container-wide pb-10 sm:pb-14">
        <h2 className="font-display-bolt mb-2 text-xl font-semibold text-slate-900">Frequently asked questions</h2>
        <p className="mb-6 max-w-xl text-sm text-slate-500">What to know before your vision test.</p>
        <Accordion items={faqs} />
      </section>

      <ServiceCTA
        individualText="Need a vision or color vision test for a job? Book a visit, or add it to your physical."
        bookLabel="Book a vision test"
      />
    </>
  );
}
