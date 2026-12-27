// Contact-form backend on Vercel (replaces the Supabase send-contact-email function,
// which cannot send: the old Resend account may only email its own address,
// 0325, while the form sends to 0327).
// Automation (2026-12-27): every submission instantly (1) emails Adil,
// (2) auto-replies to the lead by email when they left an email address,
// and (3) posts the lead to LEAD_WEBHOOK_URL (n8n/Make/Zapier) when that
// env var is set — that webhook is the WhatsApp-notification/auto-reply
// hook (WhatsApp Business API via the automation layer). Without the
// webhook env var, WhatsApp notification is honestly reported as
// not_configured; the success screen still offers one-tap WhatsApp.
// Sends the lead to Adil via Resend. The key comes from the RESEND_API_KEY
// env var (server-side only, never in the repo).
// Key rotated 2026-11-19 (new "portfolio-contact-form" key, 0322 account);
// this redeploy picks up the updated Vercel env var.

type ContactBody = { name?: unknown; email?: unknown; subject?: unknown; message?: unknown; hearAbout?: unknown; kind?: unknown; need?: unknown; detail?: unknown; size?: unknown; contactType?: unknown; contact?: unknown; page?: unknown; website?: unknown; consent?: unknown };

// Clinic intake (2026-12-27): 3-step form sends need/size/contact-last.
// Allowlisted so only known labels reach the lead email.
const INTAKE_NEEDS = ["Missed calls answered", "More bookings + follow-up", "Bring back past patients", "Clinic website / Google visibility", "Not sure — advise me"];
const INTAKE_SIZES = ["1 location", "2–3 locations", "4+ locations"];
// Category-specific detail per need — must mirror ClinicIntake.tsx.
const INTAKE_DETAILS: Record<string, string[]> = {
  "Missed calls answered": ["Under 5 a week", "5–15 a week", "15–30 a week", "30+ a week", "Not sure — we don't track it"],
  "More bookings + follow-up": ["Google — we reply same day", "Instagram / DMs — replies are slow", "Website forms — often next day", "Referrals only — no system yet", "Enquiries come, but no-shows hurt us"],
  "Bring back past patients": ["Under 500 patients", "500–2,000 patients", "2,000–5,000 patients", "5,000+ patients", "No list — records are scattered"],
  "Clinic website / Google visibility": ["No website yet", "Website is old / not booking patients", "Not showing on Google Maps", "Showing, but very few reviews", "Website fine — invisible in AI search"],
  "Not sure — advise me": ["Empty slots in the calendar", "Calls go unanswered", "Patients don't come back", "New patients can't find us", "No-shows and late cancellations"],
};

// Self-reported attribution options (AI SEO measurement). Allowlisted so
// only a known source label can reach the email.
const HEAR_ABOUT_OPTIONS = ["ChatGPT", "Perplexity", "Google AI", "Google search", "LinkedIn", "Referral", "Other"];

const TO_EMAIL = "adiltariq0322@gmail.com";
const ADIL_WHATSAPP = "923706710778";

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
  const isPartial = body.kind === "clinic-intake-partial";
  const isIntake = body.kind === "clinic-intake" || isPartial;
  const consent = body.consent === true;
  const intakeNeed = typeof body.need === "string" && INTAKE_NEEDS.includes(body.need) ? body.need : "";
  const intakeSize = typeof body.size === "string" && INTAKE_SIZES.includes(body.size) ? body.size : "";
  const intakeDetail = typeof body.detail === "string" && intakeNeed && (INTAKE_DETAILS[intakeNeed] ?? []).includes(body.detail) ? body.detail : "";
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
    if (!intakeDetail) bad.push("detail");
    if (isPartial && !consent) bad.push("consent");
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
  const leadSubject = isIntake ? `${isPartial ? "Partial (abandoned) intake" : "Clinic intake"}: ${intakeNeed} (${intakeSize})` : subject;
  const leadMessage = isIntake
    ? `Need: ${intakeNeed}\nDetail: ${intakeDetail}\nClinic size: ${intakeSize}\nReply via: ${contactType}\nContact: ${contact}${page ? `\nPage: ${page}` : ""}`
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

  const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "Xavan Solutions <onboarding@resend.dev>";
  const sendEmail = async (payload: Record<string, unknown>) => {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${RESEND_API_KEY}` },
      body: JSON.stringify(payload),
    });
    const d: any = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, data: d };
  };

  // 1) Instant notification to Adil — this one must succeed.
  let notify: { ok: boolean; status: number; data: any };
  try {
    notify = await sendEmail({
      from: FROM_EMAIL,
      to: [TO_EMAIL],
      ...(leadEmail ? { reply_to: leadEmail } : {}),
      subject: isIntake ? `${isPartial ? "⏳ Partial lead (consented reminder)" : "🔥 Instant lead"} — Clinic intake: ${intakeNeed} (${intakeSize})` : `🔥 Instant lead — ${leadSubject}`,
      html,
      text: `New ${isIntake ? "clinic intake" : "inquiry"} from xavansolutions.com\n\nName: ${leadName}\nReply via: ${isIntake ? `${contactType} ${contact}` : leadEmail}\nSubject: ${leadSubject}\n\n${leadMessage}\n\nReply fast: ${isIntake && contactType === "whatsapp" ? `https://wa.me/${contact.replace(/\D/g, "")}` : leadEmail}`,
    });
  } catch (err) {
    console.error("Resend request failed:", err);
    return res.status(502).json({ error: "Failed to send email" });
  }
  if (!notify.ok) {
    console.error("Resend error:", notify.status, notify.data);
    return res.status(502).json({ error: "Failed to send email", details: notify.data });
  }

  // 2) Instant auto-reply to the lead (email leads). Non-blocking: a
  // failure here never loses the lead, it is reported in the response.
  let autoReply: "sent" | "failed" | "not_applicable" = "not_applicable";
  // Sanitized Resend error (status + name/message, never the API key) so a
  // failed confirmation is diagnosable from the response/logs. Known cause
  // 2026-12-27: FROM is still onboarding@resend.dev (sandbox), which Resend
  // only delivers to the account owner's own address — every other lead's
  // auto-reply is rejected until xavansolutions.com is verified in Resend
  // and RESEND_FROM_EMAIL is set to an @xavansolutions.com sender.
  let autoReplyError = "";
  if (leadEmail) {
    try {
      const ar = await sendEmail({
        from: FROM_EMAIL,
        to: [leadEmail],
        reply_to: "adil@xavansolutions.com",
        subject: isPartial ? "Finish your clinic demo request — 20 seconds left" : "Got it — Xavan Solutions is on it ✅",
        html: `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#1f2937;line-height:1.65;max-width:560px;margin:0 auto;padding:24px">
          <h1 style="font-size:20px;margin:0 0 12px">Thanks${name ? `, ${escapeHtml(name)}` : ""} — we got your message instantly.</h1>
          <p style="margin:0 0 12px">This is an automatic confirmation from <strong>Xavan Solutions</strong>. Our team has just been notified${isIntake ? ` about: <strong>${escapeHtml(intakeNeed)}</strong> (${escapeHtml(intakeSize)})` : ""} and will reply personally as soon as possible — no waiting in silence.</p>
          <p style="margin:0 0 12px">Want to move faster? Message us on WhatsApp and mention this form:</p>
          <p style="margin:0 0 20px"><a href="https://wa.me/${ADIL_WHATSAPP}" style="display:inline-block;background:#047857;color:#ffffff;padding:11px 22px;border-radius:8px;text-decoration:none;font-weight:600">Continue on WhatsApp</a></p>
          <p style="margin:0 0 6px">While you wait, try the live AI clinic chatbot demo: <a href="https://xavansolutions.com/demo" style="color:#047857;font-weight:600">xavansolutions.com/demo</a></p>
          <p style="margin:18px 0 0;color:#6b7280;font-size:13px">Xavan Solutions · AI receptionists &amp; chat agents for dental and aesthetic clinics · xavansolutions.com</p>
        </div>`,
        text: `Thanks${name ? `, ${name}` : ""} — we got your message instantly. This is an automatic confirmation from Xavan Solutions; our team has just been notified and will reply personally as soon as possible. Faster: WhatsApp https://wa.me/${ADIL_WHATSAPP} · Live demo: https://xavansolutions.com/demo`,
      });
      autoReply = ar.ok ? "sent" : "failed";
      if (!ar.ok) {
        autoReplyError = `${ar.status} ${ar.data?.name ?? ""} ${ar.data?.message ?? ""}`.trim().slice(0, 300);
        console.error("Auto-reply failed:", autoReplyError);
      }
    } catch (err) {
      autoReply = "failed";
      autoReplyError = err instanceof Error ? err.message.slice(0, 300) : "request failed";
      console.error("Auto-reply request failed:", err);
    }
  }

  // 2b) If the lead's instant confirmation could not be sent, alert Adil
  // immediately (this alert goes to the account owner, so it delivers even
  // while the sender domain is unverified) — the lead must never sit in
  // silence thinking nobody replied. Adil replies manually from the alert.
  if (leadEmail && autoReply === "failed") {
    try {
      await sendEmail({
        from: FROM_EMAIL,
        to: [TO_EMAIL],
        reply_to: leadEmail,
        subject: `⚠️ Auto-reply FAILED — reply manually to ${leadEmail}`,
        text: `The instant confirmation to this lead could not be sent, so they have received NOTHING yet. Please reply to them manually now.\n\nLead: ${leadName} <${leadEmail}>\nSubject: ${leadSubject}\n\n${leadMessage}\n\nResend error: ${autoReplyError || "unknown"}\nLikely fix: verify xavansolutions.com in Resend (DNS records at Hostinger), then set RESEND_FROM_EMAIL to an @xavansolutions.com sender in Vercel and redeploy. Until then onboarding@resend.dev only delivers to the Resend account owner.`,
      });
    } catch (err) {
      console.error("Auto-reply failure alert failed:", err);
    }
  }

  // 3) Instant webhook for WhatsApp notification to Adil + WhatsApp
  // auto-reply to the lead, via n8n/Make/Zapier + WhatsApp Business API.
  // Only runs when LEAD_WEBHOOK_URL is configured in Vercel env.
  let whatsapp: "sent" | "failed" | "not_configured" = "not_configured";
  const webhookUrl = process.env.LEAD_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const wr = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.LEAD_WEBHOOK_TOKEN ? { Authorization: `Bearer ${process.env.LEAD_WEBHOOK_TOKEN}` } : {}),
        },
        body: JSON.stringify({
          event: isPartial ? "partial_lead_abandoned" : "new_lead",
          source: "xavansolutions.com",
          kind: isIntake ? "clinic-intake" : "contact",
          name: leadName,
          need: intakeNeed || undefined,
          detail: intakeDetail || undefined,
          size: intakeSize || undefined,
          contactType: isIntake ? contactType : "email",
          contact: isIntake ? contact : leadEmail,
          subject: leadSubject,
          message: leadMessage,
          page: page || undefined,
          notifyWhatsApp: ADIL_WHATSAPP,
          autoReplyWhatsApp: isIntake && contactType === "whatsapp" ? contact.replace(/\D/g, "") : undefined,
          autoReplyText: `Thanks${name ? ` ${name}` : ""} — Xavan Solutions got your message instantly and our team has been notified. We'll reply personally as soon as possible. Live demo: https://xavansolutions.com/demo`,
          consent,
          reminderSequence: isPartial ? [
            { after: "1 hour", channel: contactType, text: "Quick reminder: finish your Xavan clinic demo request (20 seconds): https://xavansolutions.com/contact" },
            { after: "1 day", channel: contactType, text: "Still losing patients to missed calls? See the live AI clinic demo: https://xavansolutions.com/demo" },
            { after: "3 days", channel: contactType, text: "Last note from Xavan Solutions — want the sample built on your clinic? Reply here and we will set it up. Reply STOP to end." },
          ] : undefined,
          receivedAt: new Date().toISOString(),
        }),
      });
      whatsapp = wr.ok ? "sent" : "failed";
      if (!wr.ok) console.error("Lead webhook failed:", wr.status);
    } catch (err) {
      whatsapp = "failed";
      console.error("Lead webhook request failed:", err);
    }
  }

  return res.status(200).json({ success: true, id: notify.data.id, notified: true, autoReply, ...(autoReplyError ? { autoReplyError } : {}), whatsapp });
}
