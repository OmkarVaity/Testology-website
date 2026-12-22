import { CheckCircle2 } from "lucide-react";

export type GlanceFact = { label: string; value: string };

// Shared block for service pages: who the service is for, plus quick practical facts (walk-in or appointment,
// what to bring, which regulation it satisfies). Only state facts we're sure of — leave a fact out rather than
// guess (e.g. durations or result times we haven't confirmed).
export function ServiceAtAGlance({ whoNeedsIt, facts }: { whoNeedsIt: string[]; facts: GlanceFact[] }) {
  return (
    <section className="container-wide pt-8 sm:pt-14" aria-label="At a glance">
      <div className="grid gap-6 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-2 lg:gap-10">
        <div>
          <h2 className="font-display-bolt mb-4 text-lg font-semibold text-slate-900">Who needs it</h2>
          <ul className="space-y-2.5">
            {whoNeedsIt.map((item) => (
              <li key={item} className="flex gap-2.5 text-sm text-slate-600">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-display-bolt mb-4 text-lg font-semibold text-slate-900">At a glance</h2>
          <dl className="divide-y divide-slate-100">
            {facts.map((fact) => (
              <div key={fact.label} className="grid gap-1 py-2.5 first:pt-0 sm:grid-cols-[9rem_1fr] sm:gap-4">
                <dt className="text-sm font-semibold text-slate-900">{fact.label}</dt>
                <dd className="text-sm text-slate-600">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
