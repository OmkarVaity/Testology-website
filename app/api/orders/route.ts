import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { clinicOffersService, getService } from "@/content/escreen-services";
import { siteConfig } from "@/content/site-config";
import { getAllClinics } from "@/lib/clinic-directory";
import {
  drugTestReasons,
  fieldErrors,
  formatOrderPhone,
  healthServiceReasons,
  ORDERING_ENABLED,
  orderSchema,
  reasonLabel,
  referralSources,
} from "@/lib/ordering";
import { sendCustomerEmail, sendTeamEmail } from "@/lib/team-email";
import { buildOrderConfirmation } from "@/lib/order-confirmation";
import { guardForm, mayEmailCustomer } from "@/lib/spam-guard";
import { logToSheet } from "@/lib/sheet-log";

// Pilot: an order is a *request*. It's emailed to the team inbox (subject "[Website] Order request: …", so
// requests are easy to count and filter), and a representative calls the customer to confirm the test, price and
// payment, and to collect the rest of the clinic's check-in details by phone. Nothing is charged or stored here.
//
// Kept out of the email on purpose: date of birth, SSN and other check-in details (never collected online), and
// the person's name in the subject line.
export async function POST(request: Request) {
  if (!ORDERING_ENABLED) {
    return NextResponse.json({ error: "Online ordering isn't open. Please call us to place this order." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Bots get a believable fake reference and nothing is sent; heavy repeat use gets a 429.
  const blocked = guardForm(request, body, {
    form: "order",
    botResponse: { reference: `TST-${randomBytes(3).toString("hex").toUpperCase()}`, emailedCopy: true },
  });
  if (blocked) return blocked;

  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the highlighted fields", fields: fieldErrors(parsed.error) }, { status: 400 });
  }
  const order = parsed.data;

  // The browser only shows eligible clinics, but re-check here: clinic must exist and offer every chosen test.
  const clinic = getAllClinics().find((c) => c.id === order.clinic.clinicId);
  if (!clinic) {
    return NextResponse.json({ error: "That clinic is no longer available. Please choose another." }, { status: 400 });
  }
  const services = order.tests.items.map((item) => ({ item, service: getService(item.serviceId)! }));
  const unsupported = services.filter(({ service }) => !clinicOffersService(clinic, service));
  if (unsupported.length) {
    return NextResponse.json(
      {
        error: `${clinic.name} doesn't offer ${unsupported.map(({ service }) => service.name).join(", ")}. Please choose another clinic.`,
      },
      { status: 400 },
    );
  }

  const reference = `TST-${randomBytes(3).toString("hex").toUpperCase()}`;
  const { details, tests } = order;
  const testLines = services.map(({ item, service }) => {
    const panel = service.panels?.find((p) => p.code === item.panelCode);
    // Services we provide ourselves (no eScreen order-screen name) are arranged in-house, not in eScreen.
    const inHouse = service.escreenName ? "" : " [Testology in-house: not ordered through eScreen]";
    return `  - ${service.name}${panel ? ` — ${panel.code} ${panel.name}` : ""}${inHouse}`;
  });
  const reasons = [
    tests.drugTestReason && `Drug/alcohol test: ${reasonLabel(tests.drugTestReason, drugTestReasons)}`,
    tests.healthServiceReason && `Health service: ${reasonLabel(tests.healthServiceReason, healthServiceReasons)}`,
    tests.reasonOther && `Details: ${tests.reasonOther}`,
  ].filter(Boolean) as string[];
  const source = reasonLabel(details.referralSource, referralSources) ?? "Not given";

  const text = `
New order request from the website — please call the customer.
Reference: ${reference}

TESTS
${testLines.join("\n")}
Reason: ${reasons.length ? reasons.join("; ") : "—"}

CLINIC
${clinic.name}
${clinic.address}, ${clinic.city}, ${clinic.state} ${clinic.zip}${clinic.phone ? `\nPhone: ${clinic.phone}` : ""}

CONTACT
Ordering for: ${details.orderingFor === "employee" ? `An employee (employer: ${details.companyName})` : "Themselves"}
Name:   ${details.firstName} ${details.lastName}
Phone:  ${formatOrderPhone(details.phone)}
Email:  ${details.email}
Heard about us: ${source}

NEXT STEPS
Call to confirm the test and price, take payment, and collect the remaining check-in details (date of birth,
SSN, and the employee's details if an employer ordered) by phone. Then send the clinic authorization.

Reply to this email to contact ${details.firstName} directly.
  `.trim();

  const where = `${clinic.city}, ${clinic.state}`;
  const [sent, logged] = await Promise.all([
    sendTeamEmail({ kind: "Order request", summary: `${reference} · ${where}`, replyTo: details.email, text }),
    logToSheet("Order request", {
      Reference: reference,
      Tests: services.map(({ service }) => service.name),
      Reason: reasons.join("; "),
      Clinic: `${clinic.name}, ${where}`,
      "Ordering for": details.orderingFor === "employee" ? `Employer: ${details.companyName}` : "Self",
      Name: `${details.firstName} ${details.lastName}`,
      Phone: formatOrderPhone(details.phone),
      Email: details.email,
      "Heard about us": source,
    }),
  ]);
  if (!sent && !logged) {
    return NextResponse.json(
      { error: `We couldn't send your request. Please call us at ${siteConfig.contact.tollFree} and we'll take care of it.` },
      { status: 502 },
    );
  }

  // A copy for the customer to keep. The request is already with the team, so a failure here doesn't fail the
  // order; the thank-you screen just tells them to save or print the page instead.
  const confirmation = buildOrderConfirmation({
    reference,
    firstName: details.firstName,
    orderingFor: details.orderingFor,
    companyName: details.companyName,
    tests: services.map(({ item, service }) => {
      const panel = service.panels?.find((p) => p.code === item.panelCode);
      return panel ? `${service.name} (${panel.code} ${panel.name})` : service.name;
    }),
    clinic,
    email: details.email,
    phone: formatOrderPhone(details.phone),
  });
  // Capped per address, so the form can't be used to flood someone else's inbox.
  const emailedCopy = mayEmailCustomer(details.email) && (await sendCustomerEmail({ to: details.email, ...confirmation }));

  return NextResponse.json({ reference, emailedCopy });
}
