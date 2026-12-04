import { TrustBar } from "@/components/sections/TrustBar";
import { QuickInfoStrip } from "@/components/sections/QuickInfoStrip";
import { Hero } from "@/components/sections/Hero";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Testimonials } from "@/components/sections/Testimonials";
import { Affiliations } from "@/components/sections/Affiliations";
import { ClinicPreview } from "@/components/sections/ClinicPreview";
import { Services } from "@/components/sections/Services";
import { FeaturedTests } from "@/components/sections/FeaturedTests";
import { DotTesting } from "@/components/sections/DotTesting";
import { Benefits } from "@/components/sections/Benefits";
import { EmployerSolutions } from "@/components/sections/EmployerSolutions";
import { Contact } from "@/components/sections/Contact";
import { NearYou } from "@/components/sections/NearYou";
import { features } from "@/lib/features";

// Order: who we are → occupational health services → employers → drug & DOT testing → how a visit works →
// why us → popular drug panels → visiting the clinic → trust → contact.
export default function HomePage() {
  return (
    <>
      <TrustBar />
      <Hero />
      {/* "Near Brookline, MA": the closest clinics to the visitor, so out-of-town visitors see their own area. */}
      {features.clinicLocator && <NearYou />}
      <Services />
      <EmployerSolutions />
      <DotTesting />
      <QuickInfoStrip />
      <HowItWorks />
      <Benefits />
      <FeaturedTests />
      <ClinicPreview />
      {/* Clinic photo gallery ("Take a look inside") is hidden for now; add <FacilityGallery /> back here to show it. */}
      <Affiliations />
      <Testimonials />
      <Contact />
    </>
  );
}
