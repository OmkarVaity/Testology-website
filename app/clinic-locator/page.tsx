import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { features } from "@/lib/features";
import { ServicePageHeader } from "@/components/sections/ServicePageHeader";
import { ClinicLocator } from "@/components/sections/ClinicLocator";
import { DirectoryLinkGrid } from "@/components/sections/ClinicDirectory";
import { getAllStates, statePath } from "@/lib/clinic-directory";

export const metadata: Metadata = {
  title: "Find a Drug Testing Clinic Near You | Testology, Inc.",
  description:
    "Find a Testology partner clinic near you for drug testing, DOT physicals, and occupational health services: 7,600+ partner clinics and lab collection sites nationwide.",
  // Searches live in the query string (?q=…); they all point search engines at the one locator page.
  alternates: { canonical: "/clinic-locator" },
};

export default function ClinicLocatorPage() {
  if (!features.clinicLocator) notFound();
  const states = getAllStates();

  return (
    <>
      <ServicePageHeader
        eyebrow="Testology network"
        title="Find a clinic near you"
        tagline="Search our nationwide network of partner clinics"
        intro="Testology works with 7,600+ partner clinics and lab collection sites across the US, including Quest and LabCorp locations. Search by zip code or address to find the closest one for drug testing, DOT physicals, and occupational health services."
        iconName="Building2"
        color="from-primary-500 to-primary-700"
      />

      <section className="container-wide py-10 sm:py-14">
        <ClinicLocator />
      </section>

      <section className="container-wide pb-16">
        <h2 className="font-display-bolt mb-2 text-2xl font-semibold text-slate-900">Browse clinics by state</h2>
        <p className="mb-5 text-sm text-slate-500">Every Testology partner clinic, grouped by state and city.</p>
        <DirectoryLinkGrid
          links={states.map((state) => ({ href: statePath(state), label: state.name, count: state.clinics.length }))}
        />
      </section>
    </>
  );
}
