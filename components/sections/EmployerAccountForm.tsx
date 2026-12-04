"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { siteConfig } from "@/content/site-config";
import { useFormTimer } from "@/lib/use-form-timer";
import { track } from "@/lib/analytics";
import {
  dotAgencyOptions,
  employeeCountOptions,
  employerAccountSchema,
  employerServiceOptions,
  industryOptions,
  programTypeOptions,
  type EmployerAccountValues,
} from "@/lib/validations";

// 16px text on phones so iOS doesn't zoom in when a field is focused.
const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 text-base text-slate-900 focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 aria-[invalid=true]:border-red-400 sm:text-sm";
const checkboxRow = "flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-700";
const checkbox = "h-5 w-5 shrink-0 accent-[var(--color-primary-600)]";

// The schema normalizes the checkbox groups, so the form's input and output types differ.
type FormInput = z.input<typeof employerAccountSchema>;
type FieldName = keyof FormInput;

export function EmployerAccountForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const successRef = useRef<HTMLHeadingElement>(null);
  const elapsed = useFormTimer();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormInput, unknown, EmployerAccountValues>({
    resolver: zodResolver(employerAccountSchema),
    defaultValues: { services: [], dotAgencies: [], fax: "" },
    shouldFocusError: true,
  });

  // Only ask which DOT agency when the program involves DOT testing.
  const programType = useWatch({ control, name: "programType" });
  const isDot = programType === "DOT-regulated" || programType === "Both DOT and non-DOT";

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  async function onSubmit(values: EmployerAccountValues) {
    setStatus("submitting");
    setServerError("");
    try {
      const res = await fetch("/api/employer-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Drop agencies ticked before switching the program to non-DOT.
        body: JSON.stringify({ ...(isDot ? values : { ...values, dotAgencies: [] }), _elapsed: elapsed() }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "");
      }
      // Multiple-choice answers only; nothing the employer typed.
      track("employer-account-submitted", { program: values.programType, size: values.employeeCount });
      setStatus("success");
    } catch (err) {
      setServerError(
        (err instanceof Error && err.message) || `Something went wrong. Please call us at ${siteConfig.contact.tollFree}.`,
      );
      setStatus("error");
    }
  }

  const a11y = (name: FieldName) => ({
    id: `employer-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `employer-${name}-error` : undefined,
  });
  const errorText = (name: FieldName) =>
    errors[name] && (
      <span id={`employer-${name}-error`} className="mt-1 block text-xs text-red-600">
        {errors[name]?.message as string}
      </span>
    );
  const label = (text: string, required = false) => (
    <span className="mb-1.5 block text-sm font-medium text-slate-700">
      {text}
      {required && (
        <span className="text-red-600" aria-hidden>
          {" "}
          *
        </span>
      )}
    </span>
  );
  const select = (name: FieldName, options: readonly string[]) => (
    <select {...register(name)} {...a11y(name)} defaultValue="" className={`h-12 ${inputClass}`} aria-required>
      <option value="" disabled>
        Select…
      </option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );

  if (status === "success") {
    return (
      <div className="flex flex-col items-center py-12 text-center">
        <CheckCircle2 className="mb-4 h-14 w-14 text-primary-600" aria-hidden />
        <h3 ref={successRef} tabIndex={-1} className="font-display-bolt mb-2 text-2xl font-bold text-slate-900 focus:outline-none">
          Thanks — we&apos;ve received your request
        </h3>
        <p className="max-w-sm text-slate-500">
          Our team will contact you to confirm your services and set up your account. Questions in the meantime? Call{" "}
          <a href={`tel:+1${siteConfig.contact.tollFree.replace(/-/g, "")}`} className="font-semibold text-primary-700">
            {siteConfig.contact.tollFree}
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {/* Honeypot — off-screen and skipped by keyboard and screen readers. */}
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
        <label>
          Fax
          <input type="text" tabIndex={-1} autoComplete="off" {...register("fax")} />
        </label>
      </div>

      <fieldset className="space-y-5">
        <legend className="font-display-bolt mb-1 text-base font-semibold text-slate-900">Your company</legend>
        <label className="block">
          {label("Company name", true)}
          <input {...register("companyName")} {...a11y("companyName")} className={`h-12 ${inputClass}`} autoComplete="organization" aria-required />
          {errorText("companyName")}
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            {label("Industry", true)}
            {select("industry", industryOptions)}
            {errorText("industry")}
          </label>
          <label className="block">
            {label("Number of employees", true)}
            {select("employeeCount", employeeCountOptions)}
            {errorText("employeeCount")}
          </label>
        </div>
        <label className="block">
          {label("Where are your employees based?")}
          <input {...register("location")} {...a11y("location")} className={`h-12 ${inputClass}`} placeholder="e.g. Boston, Cambridge, multiple MA sites" />
          {errorText("location")}
        </label>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="font-display-bolt mb-1 text-base font-semibold text-slate-900">Your program</legend>
        <label className="block">
          {label("Is your testing DOT-regulated?", true)}
          {select("programType", programTypeOptions)}
          {errorText("programType")}
        </label>

        {isDot && (
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-700">Which DOT agency? (if you know)</legend>
            <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-3">
              {dotAgencyOptions.map((agency) => (
                <label key={agency} className={checkboxRow}>
                  <input type="checkbox" value={agency} {...register("dotAgencies")} className={checkbox} />
                  {agency}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset aria-describedby={errors.services ? "employer-services-error" : undefined}>
          <legend className="mb-2 text-sm font-medium text-slate-700">
            Services you need
            <span className="text-red-600" aria-hidden>
              {" "}
              *
            </span>
          </legend>
          <div className="grid gap-x-4 sm:grid-cols-2">
            {employerServiceOptions.map((option) => (
              <label key={option} className={checkboxRow}>
                <input type="checkbox" value={option} {...register("services")} className={checkbox} />
                {option}
              </label>
            ))}
          </div>
          {errorText("services")}
        </fieldset>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="font-display-bolt mb-1 text-base font-semibold text-slate-900">Who should we contact?</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            {label("Your name", true)}
            <input {...register("contactName")} {...a11y("contactName")} className={`h-12 ${inputClass}`} autoComplete="name" aria-required />
            {errorText("contactName")}
          </label>
          <label className="block">
            {label("Job title")}
            <input {...register("jobTitle")} {...a11y("jobTitle")} className={`h-12 ${inputClass}`} autoComplete="organization-title" placeholder="e.g. HR manager, safety director" />
            {errorText("jobTitle")}
          </label>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            {label("Work email", true)}
            <input type="email" {...register("email")} {...a11y("email")} className={`h-12 ${inputClass}`} autoComplete="email" aria-required />
            {errorText("email")}
          </label>
          <label className="block">
            {label("Phone", true)}
            <input type="tel" inputMode="tel" {...register("phone")} {...a11y("phone")} className={`h-12 ${inputClass}`} autoComplete="tel" aria-required />
            {errorText("phone")}
          </label>
        </div>
        <label className="block">
          {label("Anything else we should know?")}
          <textarea
            rows={4}
            {...register("message")}
            {...a11y("message")}
            className={`py-3 ${inputClass}`}
            placeholder="How many new hires a month, your current provider, when you'd like to start… Please don't include employee health details."
          />
          {errorText("message")}
        </label>
      </fieldset>

      {serverError && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-600 text-base font-semibold text-white shadow-lg shadow-primary-500/30 transition hover:bg-primary-700 disabled:opacity-60 sm:text-sm"
      >
        {status === "submitting" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        Request my employer account
      </button>
    </form>
  );
}
