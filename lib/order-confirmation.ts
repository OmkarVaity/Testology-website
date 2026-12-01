// The "we received your order request" email sent to the customer after /order. It repeats only what they entered
// (tests, clinic, contact) plus next steps — never date of birth, SSN or results, which aren't collected online.
import { directionsUrl, type Clinic } from "@/content/clinics";
import { siteConfig } from "@/content/site-config";

export type ConfirmationInput = {
  reference: string;
  firstName: string;
  orderingFor: "self" | "employee";
  companyName?: string;
  tests: string[];
  clinic: Clinic;
  email: string;
  phone: string; // already formatted, e.g. (617) 555-0142
};

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function nextSteps({ clinic, email, phone, orderingFor }: ConfirmationInput): string[] {
  return [
    `A representative calls you at ${phone} to confirm your test, the price, payment, and the remaining details the clinic needs.`,
    `We email your authorization for ${clinic.name} to ${email}.`,
    "Visit the clinic with the authorization and a government-issued photo ID.",
    orderingFor === "employee"
      ? "Results are sent directly to the employer."
      : "We email your results to you once they're ready.",
  ];
}

export function buildOrderConfirmation(input: ConfirmationInput): { subject: string; text: string; html: string } {
  const { reference, firstName, orderingFor, companyName, tests, clinic } = input;
  const clinicAddress = `${clinic.address}, ${clinic.city}, ${clinic.state} ${clinic.zip}`;
  const directions = directionsUrl(clinic);
  const steps = nextSteps(input);
  const tel = siteConfig.contact.tollFree;
  const subject = `We received your order request ${reference}`;

  const text = `
Hi ${firstName},

Thank you! A representative will take care of you from start to end.

Your reference: ${reference}

YOUR REQUEST
Test${tests.length > 1 ? "s" : ""}: ${tests.join(", ")}${orderingFor === "employee" && companyName ? `\nOrdered by: ${companyName}` : ""}
Clinic: ${clinic.name}
${clinicAddress}${clinic.phone ? `\nClinic phone: ${clinic.phone}` : ""}
Directions: ${directions}

WHAT HAPPENS NEXT
${steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}

Questions? Reply to this email or call us at ${tel}.
For your security, please don't send your Social Security number or date of birth by email. Our
representative will collect them by phone.

${siteConfig.name}
${siteConfig.location.line1}, ${siteConfig.location.line2}
  `.trim();

  const e = escapeHtml;
  const row = (label: string, value: string) =>
    `<tr><td style="padding:4px 16px 4px 0;color:#64748b;vertical-align:top;white-space:nowrap">${label}</td><td style="padding:4px 0;color:#0f172a">${value}</td></tr>`;

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#334155">
<div style="max-width:560px;margin:0 auto;padding:24px">
  <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:28px">
    <p style="margin:0 0 4px;font-size:13px;font-weight:bold;color:#0d9488;text-transform:uppercase;letter-spacing:.04em">${e(siteConfig.name)}</p>
    <h1 style="margin:0 0 8px;font-size:22px;color:#0f172a">Thank you, ${e(firstName)}!</h1>
    <p style="margin:0 0 16px;font-size:16px">A representative will take care of you from start to end.</p>
    <p style="margin:0 0 20px;font-size:14px">Your reference: <strong style="font-family:Consolas,monospace;font-size:16px;color:#0f172a">${e(reference)}</strong></p>

    <h2 style="margin:0 0 8px;font-size:15px;color:#0f172a">Your request</h2>
    <table style="border-collapse:collapse;font-size:14px;margin:0 0 20px">
      ${row(tests.length > 1 ? "Tests" : "Test", tests.map(e).join("<br>"))}
      ${orderingFor === "employee" && companyName ? row("Ordered by", e(companyName)) : ""}
      ${row("Clinic", `${e(clinic.name)}<br>${e(clinicAddress)}${clinic.phone ? `<br>${e(clinic.phone)}` : ""}<br><a href="${e(directions)}" style="color:#0f766e">Get directions</a>`)}
    </table>

    <h2 style="margin:0 0 8px;font-size:15px;color:#0f172a">What happens next</h2>
    <ol style="margin:0 0 20px;padding-left:20px;font-size:14px;line-height:1.5">
      ${steps.map((s) => `<li style="margin-bottom:6px">${e(s)}</li>`).join("")}
    </ol>

    <p style="margin:0 0 8px;font-size:14px">Questions? Reply to this email or call us at <a href="tel:+1${tel.replace(/-/g, "")}" style="color:#0f766e;font-weight:bold">${tel}</a>.</p>
    <p style="margin:0;font-size:12px;color:#64748b">For your security, please don't send your Social Security number or date of birth by email. Our representative will collect them by phone.</p>
  </div>
  <p style="margin:16px 0 0;text-align:center;font-size:12px;color:#94a3b8">${e(siteConfig.name)} · ${e(siteConfig.location.line1)}, ${e(siteConfig.location.line2)}</p>
</div>
</body></html>`;

  return { subject, text, html };
}
