"use client";

import { cloneElement, useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, Copy, Info, Loader2, Navigation, Printer } from "lucide-react";
import { directionsUrl, type Clinic } from "@/content/clinics";
import {
  clinicOffersService,
  escreenServices,
  getService,
  serviceCategoryMeta,
  type EscreenService,
  type ServiceCategory,
} from "@/content/escreen-services";
import { siteConfig } from "@/content/site-config";
import {
  clinicStepSchema,
  detailsStepSchema,
  drugTestReasons,
  fieldErrors,
  healthServiceReasons,
  reasonLabel,
  referralSources,
  reviewStepSchema,
  testsStepSchema,
} from "@/lib/ordering";
import { useClinics } from "@/lib/use-clinics";
import { useFormTimer } from "@/lib/use-form-timer";
import { track } from "@/lib/analytics";
import { ClinicPicker } from "./ClinicPicker";

type Item = { serviceId: string; panelCode?: string };

type Details = {
  orderingFor: "self" | "employee";
  companyName: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  referralSource: string;
};

const STEPS = ["Tests", "Clinic", "Details", "Review"] as const;
const CATEGORIES = Object.keys(serviceCategoryMeta) as ServiceCategory[];
const isTestCategory = (c: ServiceCategory | undefined) => c === "drug" || c === "alcohol";

const emptyDetails: Details = {
  orderingFor: "self",
  companyName: "",
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  referralSource: "",
};

// 16px text on phones: iOS Safari zooms the page in when a focused input's text is smaller than that.
const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-base text-slate-900 focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 aria-[invalid=true]:border-red-400 sm:text-sm";

/** Label + control + hint/error. Wires the error to the control so screen readers announce it with the field. */
function Field({ label, error, required, children, hint }: {
  label: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children: React.ReactElement<Record<string, unknown>>;
}) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const control = cloneElement(children, {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    "aria-required": required || undefined,
  });

  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">
        {label}
        {required && (
          <span className="text-red-600" aria-hidden>
            {" "}
            *
          </span>
        )}
      </span>
      {control}
      {hint && !error && (
        <span id={`${id}-hint`} className="mt-1 block text-xs text-slate-500">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-error`} className="mt-1 block text-xs text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}

/** One review line: stacked and left-aligned on phones, label | value columns from sm up. */
function ReviewRow({ label, onEdit, editLabel, children }: {
  label: string;
  onEdit?: () => void;
  editLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between sm:gap-4">
      <dt className="font-semibold text-slate-700">{label}</dt>
      <dd className="text-slate-600 sm:text-right">
        {children}
        {onEdit && (
          <button type="button" onClick={onEdit} aria-label={editLabel} className="mt-1 text-xs font-semibold text-primary-700 hover:underline">
            {editLabel?.split(" ")[0]}
          </button>
        )}
      </dd>
    </div>
  );
}

/** Copies `value`, then says "Copied" for a moment (also announced to screen readers). */
function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Older browsers, or the clipboard API blocked: fall back to a temporary selection.
      const field = document.createElement("textarea");
      field.value = value;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-primary-300 print:hidden"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-primary-600" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      <span className="sr-only"> reference number</span>
    </button>
  );
}

/** Smooth scrolling, unless the visitor has asked their device to reduce motion. */
function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

function formatPhone(value: string) {
  const d = value.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : value;
}

export function OrderFlow({
  initialServiceId,
  initialPanelCode,
  initialClinicId,
}: {
  initialServiceId?: string;
  /** From "Order this panel" in the drug catalog; ignored unless it's one of the service's panels. */
  initialPanelCode?: string;
  initialClinicId?: string;
}) {
  const { clinics, status: clinicsStatus } = useClinics();
  const [step, setStep] = useState(0);
  const [items, setItems] = useState<Item[]>(() => {
    const service = getService(initialServiceId);
    if (!service) return [];
    const panelCode = service.panels?.some((p) => p.code === initialPanelCode) ? initialPanelCode : service.defaultPanel;
    return [{ serviceId: service.id, panelCode }];
  });
  const [drugTestReason, setDrugTestReason] = useState("");
  const [healthServiceReason, setHealthServiceReason] = useState("");
  const [reasonOther, setReasonOther] = useState("");
  const [clinicId, setClinicId] = useState<string | null>(initialClinicId ?? null);
  const [details, setDetails] = useState<Details>(emptyDetails);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  // Spam protection (lib/spam-guard.ts): a hidden field only bots fill in, and how long the form was open.
  const [honeypot, setHoneypot] = useState("");
  const elapsed = useFormTimer();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState<{ reference: string; emailedCopy: boolean } | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  // Each step (and the confirmation) has one focusable heading; focusing it on change tells screen-reader users
  // where they are and puts keyboard users at the top of the new step instead of on the button they pressed.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasMounted = useRef(false);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
  }, [step, result]);

  // Funnel analytics: one event each time a step is shown (lib/analytics.ts; step names only, no details).
  useEffect(() => {
    if (result) return;
    const events = ["order-step-tests", "order-step-clinic", "order-step-details", "order-step-review"] as const;
    track(events[step]);
  }, [step, result]);

  const selectedServices = useMemo(
    () => items.map((i) => getService(i.serviceId)).filter((s): s is EscreenService => !!s),
    [items],
  );
  const categories = new Set(selectedServices.map((s) => s.category));
  const needsTestReason = [...categories].some(isTestCategory);
  const needsHealthReason = categories.has("health");
  const presetClinic = clinics.find((c) => c.id === initialClinicId) ?? null;
  const clinic = clinics.find((c) => c.id === clinicId) ?? null;

  const payload = {
    tests: {
      items,
      drugTestReason: needsTestReason ? drugTestReason || undefined : undefined,
      healthServiceReason: needsHealthReason ? healthServiceReason || undefined : undefined,
      reasonOther: reasonOther || undefined,
    },
    clinic: { clinicId: clinicId ?? "" },
    details: {
      ...details,
      companyName: details.orderingFor === "employee" ? details.companyName : undefined,
      referralSource: details.referralSource || undefined,
    },
    review: { agreeToTerms },
  };

  function goTo(next: number) {
    setErrors({});
    setSubmitError("");
    setStep(next);
    topRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  }

  /** Validates the current step; returns true to continue. */
  function validateStep(): boolean {
    const checks = [
      () => testsStepSchema.safeParse(payload.tests),
      () => {
        const parsed = clinicStepSchema.safeParse(payload.clinic);
        if (parsed.success && clinic && !selectedServices.every((s) => clinicOffersService(clinic, s))) {
          return { success: false as const, error: { issues: [{ path: ["clinicId"], message: "Choose a clinic that offers every test you selected" }] } };
        }
        return parsed;
      },
      () => detailsStepSchema.safeParse(payload.details),
      () => reviewStepSchema.safeParse(payload.review),
    ];
    const parsed = checks[step]();
    if (parsed.success) return true;
    setErrors(fieldErrors(parsed.error as Parameters<typeof fieldErrors>[0]));
    focusFirstError();
    return false;
  }

  /**
   * After a failed step, move to the first problem. On a phone the visitor is at the bottom by the Continue
   * button, so without this the messages appear off-screen and nothing seems to happen.
   */
  function focusFirstError() {
    setTimeout(() => {
      const el = cardRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      if (!el) return;
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: "center", behavior: scrollBehavior() });
    }, 0);
  }

  function toggleService(service: EscreenService) {
    setItems((current) =>
      current.some((i) => i.serviceId === service.id)
        ? current.filter((i) => i.serviceId !== service.id)
        : [...current, { serviceId: service.id, panelCode: service.defaultPanel }],
    );
  }

  function setPanel(serviceId: string, panelCode: string) {
    setItems((current) => current.map((i) => (i.serviceId === serviceId ? { ...i, panelCode } : i)));
  }

  function updateDetails<K extends keyof Details>(key: K, value: Details[K]) {
    setDetails((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit() {
    if (!validateStep()) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, fax: honeypot, _elapsed: elapsed() }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        track("order-submitted", {
          tests: items.length,
          ordering_for: details.orderingFor,
          heard_about: details.referralSource || "not-given",
          brighton_only: selectedServices.some((s) => s.performedAt === "testology"),
        });
        setResult({ reference: body.reference, emailedCopy: body.emailedCopy === true });
        topRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
        return;
      }
      track("order-error", { status: res.status });
      // Send the visitor back to the step with the first problem the server found.
      const fields: Record<string, string> = body.fields ?? {};
      const firstKey = Object.keys(fields)[0];
      const stepIndex = firstKey ? ["tests", "clinic", "details", "review"].indexOf(firstKey.split(".")[0]) : -1;
      if (stepIndex >= 0 && stepIndex !== step) {
        setStep(stepIndex);
      }
      setErrors(Object.fromEntries(Object.entries(fields).map(([k, v]) => [k.split(".").slice(1).join("."), v])));
      setSubmitError(body.error ?? "Something went wrong. Please try again.");
      focusFirstError();
    } catch {
      setSubmitError("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    const tel = `tel:+1${siteConfig.contact.tollFree.replace(/-/g, "")}`;
    return (
      // "Save as PDF / Print" prints just this card: the site header, footer, page intro and buttons are hidden in print.
      <div ref={topRef} className="scroll-mt-24 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8 print:border-0 print:p-0 print:shadow-none">
        <div className="mb-6 hidden items-start justify-between gap-6 border-b border-slate-200 pb-4 print:flex">
          <div>
            <p className="text-lg font-bold text-slate-900">{siteConfig.name}</p>
            <p className="text-xs text-slate-500">Order request confirmation</p>
          </div>
          <p className="text-right text-xs text-slate-500">
            {siteConfig.contact.tollFree}
            <br />
            {siteConfig.contact.examsEmail}
          </p>
        </div>

        <CheckCircle2 className="mb-3 h-10 w-10 text-primary-600" aria-hidden />
        <h2 ref={headingRef} tabIndex={-1} className="font-display-bolt mb-2 text-2xl font-semibold text-slate-900 focus:outline-none">
          Thank you!
        </h2>
        <p className="mb-5 text-lg text-slate-700">A representative will take care of you from start to end.</p>

        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 print:bg-transparent print:px-0">
          <span className="text-sm text-slate-600">Your reference</span>
          <span className="font-mono text-lg font-semibold text-slate-900">{result.reference}</span>
          <CopyButton value={result.reference} />
        </div>

        <p className="mb-6 text-sm text-slate-600 print:hidden" role="status">
          {result.emailedCopy ? (
            <>
              We&apos;ve emailed a copy to <span className="font-semibold text-slate-800">{details.email}</span>. Not in your
              inbox? Check your spam folder.
            </>
          ) : (
            <>We couldn&apos;t email you a copy, so please save or print this page.</>
          )}
        </p>

        <dl className="mb-6 divide-y divide-slate-100 rounded-xl border border-slate-100 text-sm">
          <ReviewRow label={selectedServices.length > 1 ? "Tests" : "Test"}>
            {items.map((item) => {
              const service = getService(item.serviceId)!;
              const panel = service.panels?.find((p) => p.code === item.panelCode);
              return (
                <span key={item.serviceId} className="block">
                  {service.name}
                  {panel && <span className="text-slate-400"> — {panel.code} {panel.name}</span>}
                </span>
              );
            })}
          </ReviewRow>
          {clinic && (
            <ReviewRow label="Clinic">
              <span className="block font-medium text-slate-800">{clinic.name}</span>
              <span className="block">
                {clinic.address}, {clinic.city}, {clinic.state} {clinic.zip}
              </span>
              {clinic.phone && (
                <a href={`tel:${clinic.phone}`} className="block text-primary-700 hover:underline">
                  {clinic.phone}
                </a>
              )}
              <a
                href={directionsUrl(clinic)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex min-h-10 items-center gap-1.5 font-semibold text-primary-700 hover:underline print:hidden"
              >
                <Navigation className="h-4 w-4" aria-hidden />
                Get directions
                <span className="sr-only"> (opens Google Maps in a new tab)</span>
              </a>
            </ReviewRow>
          )}
          <ReviewRow label="Contact">
            <span className="block">{[details.firstName, details.lastName].join(" ")}</span>
            {details.orderingFor === "employee" && <span className="block text-slate-400">{details.companyName} (employer)</span>}
            <span className="block break-all">{details.email}</span>
            <span className="block">{formatPhone(details.phone)}</span>
          </ReviewRow>
        </dl>

        <h3 className="mb-2 text-sm font-semibold text-slate-900">What happens next</h3>
        <ol className="mb-6 list-decimal space-y-1.5 pl-5 text-sm text-slate-600">
          <li>
            A representative calls you at {formatPhone(details.phone)} to confirm your test, the price, payment, and the
            remaining details the clinic needs.
          </li>
          <li>We email your authorization for {clinic?.name ?? "your clinic"} to {details.email}.</li>
          <li>Visit the clinic with the authorization and a government-issued photo ID.</li>
          <li>
            {details.orderingFor === "employee"
              ? "Results are sent directly to the employer."
              : "We email your results to you once they're ready."}
          </li>
        </ol>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition hover:bg-primary-700"
          >
            <Printer className="h-4 w-4" aria-hidden />
            Save as PDF / Print
          </button>
          {clinic && (
            <a
              href={directionsUrl(clinic)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-slate-200 px-5 text-sm font-semibold text-slate-700 transition hover:border-primary-300"
            >
              <Navigation className="h-4 w-4 text-primary-600" aria-hidden />
              Directions to the clinic
              <span className="sr-only"> (opens Google Maps in a new tab)</span>
            </a>
          )}
        </div>

        <p className="text-sm text-slate-500">
          Questions? Call us at{" "}
          <a href={tel} className="font-semibold text-primary-700">
            {siteConfig.contact.tollFree}
          </a>{" "}
          and mention your reference.
        </p>
      </div>
    );
  }

  return (
    <div ref={topRef} className="scroll-mt-24">
      <ol className="mb-6 grid grid-cols-4 gap-2" aria-label="Order steps">
        {STEPS.map((label, i) => (
          <li key={label}>
            <button
              type="button"
              onClick={() => i < step && goTo(i)}
              disabled={i >= step}
              aria-current={i === step ? "step" : undefined}
              className={`min-h-11 w-full border-t-4 pt-2 text-left text-xs font-semibold sm:text-sm ${
                i === step ? "border-primary-600 text-primary-700" : i < step ? "border-primary-300 text-slate-700 hover:text-primary-700" : "border-slate-200 text-slate-400"
              }`}
            >
              <span className="mr-1 text-slate-400">{i + 1}.</span>
              {label}
              {i < step && (
                <>
                  <Check className="ml-1 inline h-3.5 w-3.5 text-primary-600" aria-hidden />
                  <span className="sr-only"> (completed)</span>
                </>
              )}
            </button>
          </li>
        ))}
      </ol>

      <div ref={cardRef} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
        {/* Announced by screen readers when a step fails; focus then moves to the first problem field. */}
        <p role="alert" className="sr-only">
          {Object.keys(errors).length > 0 ? "Please fix the highlighted fields before continuing." : ""}
        </p>

        {step === 0 && (
          <div className="space-y-8">
            <h2 ref={headingRef} tabIndex={-1} className="font-display-bolt text-xl font-semibold text-slate-900 focus:outline-none">
              Choose your tests
            </h2>
            {presetClinic && (
              <p className="rounded-xl bg-primary-50 px-4 py-3 text-sm text-primary-900">
                Ordering at <span className="font-semibold">{presetClinic.name}</span>, {presetClinic.city}, {presetClinic.state}.
              </p>
            )}
            {errors.items && (
              <p id="order-items-error" className="text-sm text-red-600">
                {errors.items}
              </p>
            )}

            {CATEGORIES.map((category, categoryIndex) => (
              <fieldset key={category}>
                <legend className="font-display-bolt mb-1 text-lg font-semibold text-slate-900">
                  {serviceCategoryMeta[category].title}
                </legend>
                <p className="mb-3 text-sm text-slate-500">{serviceCategoryMeta[category].intro}</p>
                <div className={`grid gap-2 ${category === "health" ? "sm:grid-cols-2" : ""}`}>
                  {escreenServices
                    .filter((s) => s.category === category)
                    .map((service, serviceIndex) => {
                      // "Choose at least one test" points at the very first checkbox.
                      const flagMissingItems = !!errors.items && categoryIndex === 0 && serviceIndex === 0;
                      const index = items.findIndex((i) => i.serviceId === service.id);
                      const item = items[index];
                      const popular = service.panels?.filter((p) => p.popular) ?? [];
                      const unavailableHere = presetClinic && !clinicOffersService(presetClinic, service);
                      return (
                        <div
                          key={service.id}
                          className={`rounded-xl border px-4 py-3 ${item ? "border-primary-300 bg-primary-50/40" : "border-slate-200"}`}
                        >
                          <label className="flex cursor-pointer items-start gap-3">
                            <input
                              type="checkbox"
                              checked={!!item}
                              onChange={() => toggleService(service)}
                              aria-invalid={flagMissingItems || undefined}
                              aria-describedby={flagMissingItems ? "order-items-error" : undefined}
                              className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-primary-600)]"
                            />
                            <span>
                              <span className="block text-sm font-semibold text-slate-900">{service.name}</span>
                              {/* Two lines on phones keeps the 19-service list scannable; full text from sm up. */}
                              <span className="line-clamp-2 block text-xs text-slate-500 sm:line-clamp-none">
                                {service.description}
                              </span>
                              {unavailableHere && (
                                <span className="mt-1 block text-xs font-medium text-amber-700">
                                  Not offered at {presetClinic.name} — you&apos;ll choose another clinic.
                                </span>
                              )}
                            </span>
                          </label>
                          {item && service.panels && (
                            <div className="mt-3 pl-7">
                              <Field label="Panel" error={errors[`items.${index}.panelCode`]}>
                                <select
                                  value={item.panelCode ?? ""}
                                  onChange={(e) => setPanel(service.id, e.target.value)}
                                  className={inputClass}
                                >
                                  {popular.length > 0 && (
                                    <optgroup label="Popular">
                                      {popular.map((p) => (
                                        <option key={`p-${p.code}`} value={p.code}>
                                          {p.name}
                                        </option>
                                      ))}
                                    </optgroup>
                                  )}
                                  <optgroup label={`All ${service.panels.length} options`}>
                                    {service.panels.map((p) => (
                                      <option key={p.code} value={p.code}>
                                        {p.code} — {p.name}
                                      </option>
                                    ))}
                                  </optgroup>
                                </select>
                              </Field>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </fieldset>
            ))}

            {(needsTestReason || needsHealthReason) && (
              <fieldset className="space-y-4 border-t border-slate-100 pt-6">
                <legend className="font-display-bolt text-lg font-semibold text-slate-900">Reason for testing</legend>
                {needsTestReason && (
                  <fieldset aria-describedby={errors.drugTestReason ? "drug-reason-error" : undefined}>
                    <legend className="mb-1 text-sm font-medium text-slate-700">
                      Drug or alcohol test
                      <span className="text-red-600" aria-hidden>
                        {" "}
                        *
                      </span>
                    </legend>
                    <div className="grid sm:grid-cols-3 sm:gap-x-2">
                      {drugTestReasons.map((r, i) => (
                        // py-2 gives each option a comfortable tap target on phones.
                        <label key={r.value} className="flex cursor-pointer items-center gap-2 py-2 text-sm text-slate-700">
                          <input
                            type="radio"
                            name="drugTestReason"
                            value={r.value}
                            checked={drugTestReason === r.value}
                            onChange={() => setDrugTestReason(r.value)}
                            aria-invalid={(i === 0 && !!errors.drugTestReason) || undefined}
                            className="h-4 w-4 accent-[var(--color-primary-600)]"
                          />
                          {r.label}
                        </label>
                      ))}
                    </div>
                    {errors.drugTestReason && (
                      <p id="drug-reason-error" className="mt-1 text-xs text-red-600">
                        {errors.drugTestReason}
                      </p>
                    )}
                  </fieldset>
                )}
                {needsHealthReason && (
                  <div className="max-w-sm">
                    <Field label="Physical or health service" required error={errors.healthServiceReason}>
                      <select value={healthServiceReason} onChange={(e) => setHealthServiceReason(e.target.value)} className={inputClass}>
                        <option value="">Select a reason</option>
                        {healthServiceReasons.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                )}
                {((needsTestReason && drugTestReason === "other") || (needsHealthReason && healthServiceReason === "other")) && (
                  <div className="max-w-md">
                    <Field label="Specify the reason" required error={errors.reasonOther}>
                      <input value={reasonOther} onChange={(e) => setReasonOther(e.target.value)} className={inputClass} maxLength={200} />
                    </Field>
                  </div>
                )}
              </fieldset>
            )}
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 ref={headingRef} tabIndex={-1} className="font-display-bolt mb-1 text-xl font-semibold text-slate-900 focus:outline-none">
              Choose a clinic
            </h2>
            <p className="mb-4 text-sm text-slate-500">
              Showing clinics that offer: {selectedServices.map((s) => s.name).join(", ")}.
            </p>
            {clinicsStatus === "loading" && <p className="text-sm text-slate-500">Loading clinics…</p>}
            {clinicsStatus === "error" && (
              <p className="text-sm text-red-600">We couldn&apos;t load the clinic list. Please refresh the page.</p>
            )}
            {clinicsStatus === "ready" && (
              <ClinicPicker
                clinics={clinics}
                services={selectedServices}
                selectedId={clinicId}
                onSelect={(c: Clinic) => {
                  setClinicId(c.id);
                  setErrors({});
                }}
                error={errors.clinicId}
              />
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 ref={headingRef} tabIndex={-1} className="font-display-bolt mb-3 text-xl font-semibold text-slate-900 focus:outline-none">
                Who is this test for?
              </h2>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["self", "Myself"],
                    ["employee", "An employee (I'm the employer)"],
                  ] as const
                ).map(([value, label]) => (
                  <label
                    key={value}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium ${
                      details.orderingFor === value ? "border-primary-500 bg-primary-50 text-primary-800" : "border-slate-200 text-slate-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="orderingFor"
                      checked={details.orderingFor === value}
                      onChange={() => updateDetails("orderingFor", value)}
                      className="accent-[var(--color-primary-600)]"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {details.orderingFor === "employee" && (
              <Field label="Company name" required error={errors.companyName}>
                <input value={details.companyName} onChange={(e) => updateDetails("companyName", e.target.value)} className={inputClass} autoComplete="organization" />
              </Field>
            )}

            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                {details.orderingFor === "employee" ? "Your contact details" : "Your details"}
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="First name" required error={errors.firstName}>
                  <input value={details.firstName} onChange={(e) => updateDetails("firstName", e.target.value)} className={inputClass} autoComplete="given-name" />
                </Field>
                <Field label="Last name" required error={errors.lastName}>
                  <input value={details.lastName} onChange={(e) => updateDetails("lastName", e.target.value)} className={inputClass} autoComplete="family-name" />
                </Field>
                <Field label="Phone" required error={errors.phone} hint="A representative will call you here.">
                  <input type="tel" inputMode="tel" value={details.phone} onChange={(e) => updateDetails("phone", e.target.value)} className={inputClass} autoComplete="tel" />
                </Field>
                <Field label="Email" required error={errors.email} hint="We'll email the clinic authorization here.">
                  <input type="email" value={details.email} onChange={(e) => updateDetails("email", e.target.value)} className={inputClass} autoComplete="email" />
                </Field>
              </div>
            </div>

            {/* Honeypot — off-screen and skipped by keyboard and screen readers. */}
            <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
              <label>
                Fax
                <input type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
              </label>
            </div>

            <Field label="How did you hear about us?" error={errors.referralSource}>
              <select value={details.referralSource} onChange={(e) => updateDetails("referralSource", e.target.value)} className={inputClass}>
                <option value="">Select (optional)</option>
                {referralSources.map((source) => (
                  <option key={source.value} value={source.value}>
                    {source.label}
                  </option>
                ))}
              </select>
            </Field>

            <div className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden />
              <p>
                That&apos;s all we need for now. For your privacy, a representative collects the rest of what the clinic
                needs (such as date of birth{details.orderingFor === "employee" ? ", the employee's details," : ""} and
                Social Security number) by phone, not online.
              </p>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 ref={headingRef} tabIndex={-1} className="font-display-bolt text-xl font-semibold text-slate-900 focus:outline-none">
              Review your order
            </h2>

            <dl className="divide-y divide-slate-100 rounded-xl border border-slate-100 text-sm">
              <ReviewRow label="Tests" onEdit={() => goTo(0)} editLabel="Edit tests">
                {items.map((item) => {
                  const service = getService(item.serviceId)!;
                  const panel = service.panels?.find((p) => p.code === item.panelCode);
                  return (
                    <span key={item.serviceId} className="block">
                      {service.name}
                      {panel && <span className="text-slate-400"> — {panel.code} {panel.name}</span>}
                    </span>
                  );
                })}
              </ReviewRow>
              <ReviewRow label="Reason">
                {needsTestReason && <span className="block">Test: {reasonLabel(drugTestReason, drugTestReasons)}</span>}
                {needsHealthReason && (
                  <span className="block">Health service: {reasonLabel(healthServiceReason, healthServiceReasons)}</span>
                )}
                {reasonOther && <span className="block text-slate-400">{reasonOther}</span>}
              </ReviewRow>
              <ReviewRow label="Clinic" onEdit={() => goTo(1)} editLabel="Change clinic">
                {clinic && (
                  <>
                    <span className="block">{clinic.name}</span>
                    <span className="block text-slate-400">
                      {clinic.address}, {clinic.city}, {clinic.state} {clinic.zip}
                    </span>
                  </>
                )}
              </ReviewRow>
              <ReviewRow label="Contact" onEdit={() => goTo(2)} editLabel="Edit details">
                <span className="block">{[details.firstName, details.lastName].filter(Boolean).join(" ")}</span>
                {details.orderingFor === "employee" && <span className="block text-slate-400">{details.companyName} (employer)</span>}
                <span className="block break-all text-slate-400">{details.email}</span>
                <span className="block text-slate-400">{formatPhone(details.phone)}</span>
              </ReviewRow>
            </dl>

            <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
              <span className="font-semibold text-slate-700">No payment online:</span> you won&apos;t be charged now. A
              representative will call you to confirm the price and take care of payment before your visit.
            </p>

            <label className="flex items-start gap-3 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={agreeToTerms}
                onChange={(e) => setAgreeToTerms(e.target.checked)}
                aria-invalid={!!errors.agreeToTerms || undefined}
                aria-describedby={errors.agreeToTerms ? "agree-error" : undefined}
                className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-primary-600)]"
              />
              <span>
                I confirm this information is accurate and agree to the{" "}
                <Link href="/terms" className="font-semibold text-primary-700 hover:underline" target="_blank">
                  Terms of Service
                </Link>
                ,{" "}
                <Link href="/privacy-policy" className="font-semibold text-primary-700 hover:underline" target="_blank">
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link href="/hipaa-notice" className="font-semibold text-primary-700 hover:underline" target="_blank">
                  HIPAA Notice
                </Link>
                .
              </span>
            </label>
            {errors.agreeToTerms && (
              <p id="agree-error" className="text-xs text-red-600">
                {errors.agreeToTerms}
              </p>
            )}
          </div>
        )}

        {submitError && <p className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{submitError}</p>}

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
          {step > 0 ? (
            <button type="button" onClick={() => goTo(step - 1)} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
              Back
            </button>
          ) : (
            <span />
          )}
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => validateStep() && goTo(step + 1)}
              className="rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              Send my order request
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
