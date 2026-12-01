import { NextResponse } from "next/server";
import { siteConfig } from "@/content/site-config";
import { employerAccountSchema, formatPhoneNumber } from "@/lib/validations";
import { sendTeamEmail } from "@/lib/team-email";
import { logToSheet } from "@/lib/sheet-log";
import { guardForm } from "@/lib/spam-guard";

// "Set up an employer account" requests: emailed to the team inbox (reply-to set to the employer's contact) and
// copied to the "Employer account" tab of the Google Sheet if that's configured. Only if both fail is the visitor
// told to call instead.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const blocked = guardForm(request, body, { form: "employer-account" });
  if (blocked) return blocked;

  const parsed = employerAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the highlighted fields", details: parsed.error.flatten() }, { status: 400 });
  }
  const data = parsed.data;

  // Bots fill every field, including the hidden one. Pretend it worked so they don't retry.
  if (data.fax) return NextResponse.json({ status: "success" });

  const dot = data.dotAgencies.length ? ` (${data.dotAgencies.join(", ")})` : "";
  const text = `
New employer account request from the website

COMPANY
Name:       ${data.companyName}
Industry:   ${data.industry}
Employees:  ${data.employeeCount}
Location:   ${data.location || "—"}

PROGRAM
Type:       ${data.programType}${dot}
Services:
${data.services.map((s) => `  - ${s}`).join("\n")}

CONTACT
Name:   ${data.contactName}${data.jobTitle ? ` (${data.jobTitle})` : ""}
Email:  ${data.email}
Phone:  ${formatPhoneNumber(data.phone)}

NOTES
${data.message || "—"}

Reply to this email to contact ${data.contactName} directly.
  `.trim();

  const [sent, logged] = await Promise.all([
    sendTeamEmail({ kind: "Employer account", summary: data.companyName, replyTo: data.email, text }),
    logToSheet("Employer account", {
      Company: data.companyName,
      Industry: data.industry,
      Employees: data.employeeCount,
      Location: data.location,
      "Program type": data.programType,
      "DOT agencies": data.dotAgencies,
      Services: data.services,
      Contact: data.contactName,
      "Job title": data.jobTitle,
      Email: data.email,
      Phone: formatPhoneNumber(data.phone),
      Notes: data.message,
    }),
  ]);
  if (!sent && !logged) {
    return NextResponse.json(
      { error: `We couldn't send your request. Please call us at ${siteConfig.contact.tollFree}.` },
      { status: 502 },
    );
  }

  return NextResponse.json({ status: "success" });
}
