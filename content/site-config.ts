import { features } from "@/lib/features";

export type NavItem = {
  label: string;
  href: string;
  children?: NavItem[];
};

export const siteConfig = {
  name: "Testology, Inc.",
  tagline: "Occupational health and drug testing in Brighton, MA",
  url: "https://www.testology.org",

  contact: {
    tollFree: "877-211-4447",
    direct: "857-384-9194",
    emergencyDispatch: "617-777-3031",
    // The one address for every enquiry: shown on the site, and where all website forms are sent.
    examsEmail: "exams@testology.org",
  },

  location: {
    name: "Brighton Clinic",
    line1: "380 Washington St., Suite 202, 2nd Floor",
    line2: "Brighton, MA 02135",
    transit:
      "T 'B' line: Washington St. & Chiswick Rd. station. Buses 65 & 57 stop in front of clinic.",
  },

  hours: {
    weekday: "Monday–Friday: 9AM–6PM",
    saturday: "9AM–2PM",
    lastWalkIn:
      "Last walk-in for urine drug tests: 5:30 PM weekdays, 1:30 PM Saturday. All other services are by appointment only.",
  },

  social: {
    instagram: "https://www.instagram.com/testology.inc/",
    facebook: "https://www.facebook.com/Testology.org",
    linkedin: "https://www.linkedin.com/company/testology-inc",
  },

  // Primary nav — visible directly in the header. Organized by service family (occupational health first),
  // the way employers look for a provider.
  primaryNav: [
    {
      label: "Occupational Health",
      href: "/occupational-health",
      children: [
        { label: "Physicals (DOT & Pre-Employment)", href: "/physicals" },
        { label: "Respirator Clearance & Fit Testing", href: "/respiratory-fit-testing" },
        { label: "Vision & Color Vision Testing", href: "/vision-testing" },
        { label: "Vaccines", href: "/vaccines" },
        { label: "Immunity & Titer Panels", href: "/blood-profiles/immunity-panels" },
        { label: "Blood Work & Health Screenings", href: "/blood-profiles" },
      ],
    },
    {
      // Short label so the whole menu fits on laptop screens; alcohol testing is in the dropdown.
      label: "Drug Testing",
      href: "/services/drug-and-alcohol-testing",
      children: [
        { label: "Order a Test Online (Nationwide)", href: "/order" },
        { label: "Drug & Alcohol Testing", href: "/services/drug-and-alcohol-testing" },
        { label: "DOT Drug & Alcohol Testing", href: "/dot-testing" },
        { label: "Rapid Drug Testing", href: "/services/rapid-drug-testing" },
        { label: "Oral Fluid Testing", href: "/services/oral-fluid-testing" },
        { label: "Hair Drug Testing", href: "/services/hair-drug-testing" },
        { label: "Mobile & On-Site Testing", href: "/services/mobile-drug-testing" },
        { label: "Event Drug Testing", href: "/event-drug-testing" },
      ],
    },
    {
      label: "For Employers",
      href: "/employer-solutions",
      children: [
        { label: "Set Up an Employer Account", href: "/employer-account" },
        { label: "Order a Test for an Employee", href: "/order" },
        { label: "Employer Programs, TPA & Consortium", href: "/employer-solutions" },
        { label: "Occupational Health Services", href: "/occupational-health" },
        { label: "Industries We Serve", href: "/occupational-health#industries" },
        { label: "On-Site & Mobile Services", href: "/services/mobile-drug-testing" },
        { label: "Partnered Labs", href: "/partnered-labs" },
      ],
    },
    // Nationwide partner clinic search: a top-level link so first-time visitors see it without opening "More".
    ...(features.clinicLocator ? [{ label: "Find a Clinic", href: "/clinic-locator" }] : []),
    // Short labels so the whole menu fits on laptop screens. "Contact" is in "More"; the Book Appointment
    // button next to the menu also goes to the contact page.
    { label: "Pricing", href: "/catalog/drugs" },
  ] satisfies NavItem[],

  // Everything else — tucked into a "More" dropdown
  moreNav: [
    { label: "Contact Us", href: "/contact" },
    { label: "Specialty Blood Panels", href: "/blood-profiles/specialty-panels" },
    { label: "Testology Labs", href: "/testology-labs" },
    { label: "Mobile Phlebotomy", href: "/mobile-phlebotomy" },
    { label: "Paramedical Services", href: "/paramedical-services" },
    { label: "Genetic Testing", href: "/genetic-testing" },
    { label: "Lab Partnerships", href: "/lab-partnerships" },
    ...(features.clinicLocator ? [{ label: "Nationwide Services", href: "/nationwide-services" }] : []),
  ] satisfies NavItem[],
} as const;