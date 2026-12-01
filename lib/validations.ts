import { z } from "zod";

export const contactFormSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().min(10, "Enter a valid phone number"),
  service: z.enum(
    ["drug-alcohol-testing", "dot-testing", "blood-profiles", "employer-solutions", "other"],
    { errorMap: () => ({ message: "Select a service" }) },
  ),
  message: z.string().min(10, "Tell us a bit more about what you need"),
  /** Honeypot: hidden from people, so anything in it came from a bot (see lib/spam-guard.ts). */
  fax: z.string().optional(),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

const digits = (v: string) => v.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");

/** "Buy now" on a drug catalog panel: who wants it and how to reach them. Payment is arranged by staff. */
export const panelRequestSchema = z.object({
  panelId: z.string().min(1),
  name: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().refine((v) => digits(v).length === 10, "Enter a 10-digit phone number"),
  notes: z.string().trim().max(1000, "Please keep notes under 1,000 characters").optional(),
  /** Honeypot: hidden from people, so anything in it came from a bot. */
  website: z.string().optional(),
});

export type PanelRequestValues = z.infer<typeof panelRequestSchema>;

export const labTypeOptions = [
  "Clinical / full-service laboratory",
  "Toxicology / drug testing",
  "Oncology",
  "Genetic testing",
  "Specialty / esoteric testing",
  "Functional & wellness medicine",
  "Other",
] as const;

export const partnershipInterestOptions = [
  "Specimen collection at our Brighton clinic",
  "Mobile phlebotomy",
  "Patient referrals & test ordering",
  "Employer & TPA testing programs",
  "Something else",
] as const;

/** "Partner with us" form for laboratories. Business contact details only — no patient information. */
export const labPartnershipSchema = z.object({
  labName: z.string().trim().min(2, "Enter your lab or company name").max(150),
  contactName: z.string().trim().min(2, "Enter your full name").max(100),
  jobTitle: z.string().trim().max(100).optional(),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().refine((v) => digits(v).length === 10, "Enter a 10-digit phone number"),
  website: z.string().trim().max(200).optional(),
  labType: z.enum(labTypeOptions, { errorMap: () => ({ message: "Choose the type of lab" }) }),
  // A checkbox group can arrive as an array, a single value, or `false` when nothing is ticked.
  interests: z.preprocess(
    (v) => (Array.isArray(v) ? v : typeof v === "string" ? [v] : []),
    z.array(z.enum(partnershipInterestOptions)),
  ),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little about your lab and how you'd like to work together")
    .max(2000, "Please keep this under 2,000 characters"),
  /** Honeypot: hidden from people, so anything in it came from a bot. */
  fax: z.string().optional(),
});

export type LabPartnershipValues = z.infer<typeof labPartnershipSchema>;

export const industryOptions = [
  "Transportation & logistics",
  "Construction & trades",
  "Healthcare & senior care",
  "Schools, childcare & municipalities",
  "Manufacturing & warehousing",
  "Staffing agency",
  "Other",
] as const;

export const employeeCountOptions = ["Just me (owner-operator)", "2–10", "11–50", "51–200", "201–500", "500+"] as const;

export const programTypeOptions = [
  "DOT-regulated",
  "Non-DOT (company policy)",
  "Both DOT and non-DOT",
  "Not sure yet",
] as const;

export const dotAgencyOptions = ["FMCSA", "FAA", "FTA", "FRA", "PHMSA", "USCG"] as const;

export const employerServiceOptions = [
  "Pre-employment drug testing",
  "Random drug & alcohol testing",
  "Post-accident & reasonable-suspicion testing",
  "DOT physicals",
  "Pre-placement or annual physicals",
  "Respirator clearance & fit testing",
  "Vision & color vision (Ishihara) tests",
  "Vaccines",
  "Immunity titers & TB screening",
  "On-site or mobile collections",
  "TPA, random pool or consortium management",
  "Not sure yet — help me choose",
] as const;

// A checkbox group can arrive as an array, a single value, or `false` when nothing is ticked.
const checkboxGroup = <T extends readonly [string, ...string[]]>(options: T) =>
  z.preprocess((v) => (Array.isArray(v) ? v : typeof v === "string" ? [v] : []), z.array(z.enum(options)));

/** "Set up an employer account" form. Business contact details only — no employee or patient information. */
export const employerAccountSchema = z.object({
  companyName: z.string().trim().min(2, "Enter your company name").max(150),
  industry: z.enum(industryOptions, { errorMap: () => ({ message: "Choose your industry" }) }),
  employeeCount: z.enum(employeeCountOptions, { errorMap: () => ({ message: "Choose a company size" }) }),
  location: z.string().trim().max(150).optional(),
  programType: z.enum(programTypeOptions, { errorMap: () => ({ message: "Choose DOT, non-DOT, or not sure" }) }),
  dotAgencies: checkboxGroup(dotAgencyOptions),
  services: checkboxGroup(employerServiceOptions).refine((v) => v.length > 0, "Choose at least one service, or “Not sure yet”"),
  contactName: z.string().trim().min(2, "Enter your full name").max(100),
  jobTitle: z.string().trim().max(100).optional(),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().refine((v) => digits(v).length === 10, "Enter a 10-digit phone number"),
  message: z.string().trim().max(2000, "Please keep this under 2,000 characters").optional(),
  /** Honeypot: hidden from people, so anything in it came from a bot. */
  fax: z.string().optional(),
});

export type EmployerAccountValues = z.infer<typeof employerAccountSchema>;

export function formatPhoneNumber(value: string): string {
  const d = digits(value);
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : value;
}