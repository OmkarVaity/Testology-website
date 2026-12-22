import type { Metadata } from "next";
import { ServicePageHeader } from "@/components/sections/ServicePageHeader";
import { ServiceAtAGlance } from "@/components/sections/ServiceAtAGlance";
import { ServiceCTA } from "@/components/sections/ServiceCTA";
import { Reveal } from "@/components/ui/Reveal";
import { Accordion } from "@/components/ui/Accordion";

export const metadata: Metadata = {
  title: "Vaccines | Testology, Inc.",
  description:
    "On-site administration of flu, Hepatitis B, Tdap, and MMR vaccines at our Brighton, MA clinic.",
};

const vaccines = [
  {
    title: "Flu vaccine",
    description: "Seasonal influenza vaccination, available on a walk-in or scheduled basis.",
  },
  {
    title: "Hepatitis B series",
    description: "The standard three-dose series, often required for healthcare and clinical placements.",
  },
  {
    title: "Tdap (tetanus, diphtheria, pertussis)",
    description: "Booster commonly required for school, childcare, and healthcare roles.",
  },
  {
    title: "MMR (measles, mumps, rubella)",
    description: "Administered where immunity titers come back negative and vaccination is the next step.",
  },
];

const faqs = [
  {
    question: "Do I need an appointment for a vaccine?",
    answer:
      "Flu vaccines are typically available as a walk-in. Other vaccines are best scheduled in advance so we can confirm dose timing and availability.",
  },
  {
    question: "Will I receive a vaccination record?",
    answer:
      "Yes — you'll receive documentation of the vaccine administered, which you can provide to your employer, school, or personal medical records.",
  },
  {
    question: "Do you bill insurance for vaccines?",
    answer:
      "Coverage varies by vaccine and insurance plan. Contact us with your insurance details ahead of your visit and we'll confirm what applies to your situation.",
  },
];

export default function VaccinesPage() {
  return (
    <>
      <ServicePageHeader
        eyebrow="On-site administration"
        title="Vaccines"
        tagline="Flu, Hepatitis B, Tdap & MMR"
        intro="When an immunity panel comes back negative, or a role simply requires proof of vaccination, we administer common vaccines on-site at the same clinic."
        image="https://images.pexels.com/photos/6285376/pexels-photo-6285376.jpeg?auto=compress&cs=tinysrgb&w=1200"
        iconName="Syringe"
        color="from-amber-500 to-orange-600"
      />

      <ServiceAtAGlance
        whoNeedsIt={[
          "Healthcare and clinical staff (Hepatitis B, Tdap, MMR, flu)",
          "School and childcare staff (Tdap, MMR)",
          "Anyone whose immunity titer came back negative",
          "Employers offering a seasonal flu program for their team",
        ]}
        facts={[
          { label: "Visit", value: "Flu: usually walk-in. Other vaccines: by appointment" },
          { label: "Available", value: "Flu, Hepatitis B series, Tdap, and MMR" },
          { label: "Records", value: "You receive documentation to give your employer or school" },
          { label: "Insurance", value: "Coverage varies by vaccine and plan; contact us before your visit" },
        ]}
      />

      <section className="container-wide py-10 sm:py-14">
        <h2 className="font-display-bolt mb-6 text-xl font-semibold text-slate-900">
          Vaccines we administer
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {vaccines.map((vaccine, index) => (
            <Reveal key={vaccine.title} delay={index * 80}>
              <div className="card-hover rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <h3 className="font-display-bolt mb-1.5 text-base font-semibold text-slate-900">
                  {vaccine.title}
                </h3>
                <p className="text-sm text-slate-500">{vaccine.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-wide pb-10 sm:pb-14">
        <h2 className="font-display-bolt mb-2 text-xl font-semibold text-slate-900">
          Frequently asked questions
        </h2>
        <p className="mb-6 max-w-xl text-sm text-slate-500">
          What to know before scheduling a vaccine visit.
        </p>
        <Accordion items={faqs} />
      </section>

      <ServiceCTA
        individualText="Need a vaccine for work or school? Book a visit. If you need one that isn't listed here, ask us and we'll confirm whether we can give it."
        bookLabel="Book a vaccine"
      />
    </>
  );
}