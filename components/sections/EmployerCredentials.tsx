import { BadgeCheck } from "lucide-react";

// Credentials employers look for when choosing an occupational health provider. Every item here is a claim the
// site already makes on its service pages — keep it that way (add a credential only once it's true).
const credentials = [
  { title: "FMCSA National Registry", text: "DOT physicals by a certified medical examiner" },
  { title: "49 CFR Part 40", text: "DOT testing with MRO verification and Clearinghouse reporting" },
  { title: "Certified BAT technicians", text: "DOT and non-DOT breath alcohol testing" },
  { title: "SAMHSA-certified labs", text: "Non-negative screens confirmed before results are final" },
  { title: "OSHA 1910.134", text: "Respirator clearance and qualitative or quantitative fit testing" },
  { title: "Quest · eScreen · LabCorp", text: "Quest Preferred Site, eScreen Top Site, LabCorp Collection Site" },
];

export function EmployerCredentials({ className = "" }: { className?: string }) {
  return (
    <section className={`border-y border-slate-100 bg-slate-50 ${className}`} aria-labelledby="credentials-title">
      <div className="container-wide py-12">
        <h2 id="credentials-title" className="font-display-bolt mb-2 text-xl font-semibold text-slate-900">
          Certified, compliant, and audit-ready
        </h2>
        <p className="mb-6 max-w-2xl text-sm text-slate-600">
          The standards your program has to meet, and the ones we work to every day.
        </p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {credentials.map((item) => (
            <li key={item.title} className="flex gap-3 rounded-2xl border border-slate-100 bg-white p-4">
              <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" aria-hidden />
              <span>
                <span className="block text-sm font-semibold text-slate-900">{item.title}</span>
                <span className="block text-sm text-slate-500">{item.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
