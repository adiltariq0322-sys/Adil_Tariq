// Contact-form backend on Vercel (replaces the Supabase send-contact-email function,
// which cannot send: the old Resend account may only email its own address,
// 0325, while the form sends to 0327).
// Sends the lead to Adil via Resend. The key comes from the RESEND_API_KEY
// env var (server-side only, never in the repo).
// Key rotated 2026-11-19 (new "portfolio-contact-form" key, 0322 account);
// this redeploy picks up the updated Vercel env var.

type ContactBody = { name?: unknown; email?: unknown; subject?: unknown; message?: unknown; hearAbout?: unknown; kind?: unknown; need?: unknown; size?: unknown; contactType?: unknown; contact?: unknown; page?: unknown; website?: unknown };

// Clinic intake (2026-12-27): 3-step form sends need/size/contact-last.
// Allowlisted so only known labels reach the lead email.
const INTAKE_NEEDS = ["Missed calls answered", "More bookings + follow-up", "Bring back past patients", "Clinic website / Google visibility", "Not sure — advise me"];
const INTAKE_SIZES = ["1 location", "2–3 locations", "4+ locations"];

// Self-reported attribution options (AI SEO measurement). Allowlisted so
// only a known source label can reach the email.
const HEAR_ABOUT_OPTIONS = ["ChatGPT", "Perplexity", "Google AI", "Google search", "LinkedIn", "Referral", "Other"];

const TO_EMAIL = "adiltariq0322@gmail.com";

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const RESEND_API_KEY = process.env.RESEND_API_KEY;
  if (!RESEND_API_KEY) {
    return res.status(500).json({ error: "Email service not configured" });
  }

  const body = (req.body ?? {}) as ContactBody;
  // Honeypot: real visitors never fill the hidden field. Pretend success.
  if (typeof body.website === "string" && body.website.trim()) return res.status(200).json({ success: true });
  const isIntake = body.kind === "clinic-intake";
  const intakeNeed = typeof body.need === "string" && INTAKE_NEEDS.includes(body.need) ? body.need : "";
  const intakeSize = typeof body.size === "string" && INTAKE_SIZES.includes(body.size) ? body.size : "";
  const contactType = body.contactType === "email" ? "email" : body.contactType === "whatsapp" ? "whatsapp" : "";
  const contact = typeof body.contact === "string" ? body.contact.trim() : "";
  const page = typeof body.page === "string" && /^\/[a-z0-9\/-]*$/i.test(body.page) ? body.page.slice(0, 120) : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const hearAboutRaw = typeof body.hearAbout === "string" ? body.hearAbout.trim() : "";
  const hearAbout = HEAR_ABOUT_OPTIONS.includes(hearAboutRaw) ? hearAboutRaw : "";

  const bad: string[] = [];
  if (isIntake) {
    if (!intakeNeed) bad.push("need");
    if (!intakeSize) bad.push("size");
    if (!contactType) bad.push("contactType");
    if (contactType === "email" && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) || contact.length > 255)) bad.push("contact");
    if (contactType === "whatsapp" && (contact.replace(/\D/g, "").length < 7 || contact.replace(/\D/g, "").length > 15)) bad.push("contact");
    if (name.length > 100) bad.push("name");
  } else {
    if (!name || name.length > 100) bad.push("name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) bad.push("email");
    if (!subject || subject.length > 200) bad.push("subject");
    if (!message || message.length > 5000) bad.push("message");
  }
  if (bad.length) return res.status(400).json({ error: "Invalid input", details: bad });

  const leadName = isIntake ? (name || "Clinic intake lead") : name;
  const leadEmail = isIntake ? (contactType === "email" ? contact : "") : email;
  const leadSubject = isIntake ? `Clinic intake: ${intakeNeed} (${intakeSize})` : subject;
  const leadMessage = isIntake
    ? `Need: ${intakeNeed}\nClinic size: ${intakeSize}\nReply via: ${contactType}\nContact: ${contact}${page ? `\nPage: ${page}` : ""}`
    : message;

  const html = `
      <div style="background:#f4f4f7;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.06);">
          <div style="background:linear-gradient(135deg,#047857,#065f46);padding:28px 32px;">
            <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;">${isIntake ? "New Clinic Intake" : "New Portfolio Inquiry"}</h1>
            <p style="margin:6px 0 0;color:#d1fae5;font-size:13px;">${isIntake ? "Sent from the 3-step clinic intake" : "Sent from the portfolio contact form"}</p>
          </div>
          <div style="padding:28px 32px;color:#1f2937;">
            <p style="margin:0 0 20px;font-size:15px;line-height:1.6;">You've received a new message from a potential client.</p>
            <table style="width:100%;border-collapse:collapse;font-size:14px;">
              <tr><td style="padding:10px 0;color:#6b7280;width:90px;border-bottom:1px solid #f3f4f6;">Name</td><td style="padding:10px 0;border-bottom:1px solid #f3f4f6;font-weight:600;">${escapeHtml(leadName)}</td></tr>
              ${isIntake
                ? `<tr><td style="padding:10px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;">Reply via</td><td style="padding:10px 0;border-bottom:1px solid #f3f4f6;font-weight:600;">${escapeHtml(contactType)} — ${escapeHtml(contact)}</td></tr>`
                : `<tr><td style="padding:10px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;">Email</td><td style="padding:10px 0;border-bottom:1px solid #f3f4f6;"><a href="mailto:${escapeHtml(leadEmail)}" style="color:#047857;text-decoration:none;font-weight:600;">${escapeHtml(leadEmail)}</a></td></tr>`}
              <tr><td style="padding:10px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;">Subject</td><td style="padding:10px 0;border-bottom:1px solid #f3f4f6;font-weight:600;">${escapeHtml(leadSubject)}</td></tr>
              ${hearAbout ? `<tr><td style="padding:10px 0;color:#6b7280;width:90px;border-bottom:1px solid #f3f4f6;">Heard via</td><td style="padding:10px 0;border-bottom:1px solid #f3f4f6;font-weight:600;">${escapeHtml(hearAbout)}</td></tr>` : ""}
            </table>
            <div style="margin-top:24px;">
              <p style="margin:0 0 10px;color:#6b7280;font-size:13px;text-transform:uppercase;letter-spacing:0.5px;">Message</p>
              <div style="background:#f9fafb;border-left:3px solid #047857;padding:16px 18px;border-radius:6px;white-space:pre-wrap;line-height:1.6;color:#111827;">${escapeHtml(leadMessage)}</div>
            </div>
            <div style="margin-top:28px;padding-top:20px;border-top:1px solid #f3f4f6;">
              ${isIntake && contactType === "whatsapp"
                ? `<a href="https://wa.me/${contact.replace(/\D/g, "")}" style="display:inline-block;background:#047857;color:#ffffff;padding:11px 22px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">Reply on WhatsApp</a>`
                : `<a href="mailto:${escapeHtml(leadEmail)}?subject=Re:%20${encodeURIComponent(leadSubject)}" style="display:inline-block;background:#047857;color:#ffffff;padding:11px 22px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">Reply to ${escapeHtml(leadName)}</a>`}
            </div>
          </div>
          <div style="background:#f9fafb;padding:18px 32px;text-align:center;color:#9ca3af;font-size:12px;">
            Adil Tariq · AI Engineer &amp; Automation Expert
          </div>
        </div>
      </div>`;

  let resp: Response;
  try {
    resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${RESEND_API_KEY}` },
      body: JSON.stringify({
        from: "Adil Tariq <onboarding@resend.dev>",
        to: [TO_EMAIL],
        ...(leadEmail ? { reply_to: leadEmail } : {}),
        subject: isIntake ? `New Clinic Intake: ${intakeNeed}` : `New Portfolio Inquiry: ${leadSubject}`,
        html,
      }),
    });
  } catch (err) {
    console.error("Resend request failed:", err);
    return res.status(502).json({ error: "Failed to send email" });
  }

  const data: any = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    console.error("Resend error:", resp.status, data);
    return res.status(502).json({ error: "Failed to send email", details: data });
  }
  return res.status(200).json({ success: true, id: data.id });
}
