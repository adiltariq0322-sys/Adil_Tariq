import { memo, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardList, Loader2, Mail, MessageCircle, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const WHATSAPP_NUMBER = "923706710778";

export const INTAKE_NEEDS = [
  "Missed calls answered",
  "More bookings + follow-up",
  "Bring back past patients",
  "Clinic website / Google visibility",
  "Not sure — advise me",
] as const;

export const INTAKE_SIZES = ["1 location", "2–3 locations", "4+ locations"] as const;

// Category-specific second question per selected need (2026-12-27):
// the intake qualifies the actual pain, not just clinic size.
export const INTAKE_DETAILS: Record<string, { question: string; options: string[] }> = {
  "Missed calls answered": {
    question: "How many calls does your front desk miss in a week?",
    options: ["Under 5 a week", "5–15 a week", "15–30 a week", "30+ a week", "Not sure — we don't track it"],
  },
  "More bookings + follow-up": {
    question: "Where do most enquiries come from, and how fast do you reply?",
    options: ["Google — we reply same day", "Instagram / DMs — replies are slow", "Website forms — often next day", "Referrals only — no system yet", "Enquiries come, but no-shows hurt us"],
  },
  "Bring back past patients": {
    question: "How big is your past-patient list?",
    options: ["Under 500 patients", "500–2,000 patients", "2,000–5,000 patients", "5,000+ patients", "No list — records are scattered"],
  },
  "Clinic website / Google visibility": {
    question: "What is your situation today?",
    options: ["No website yet", "Website is old / not booking patients", "Not showing on Google Maps", "Showing, but very few reviews", "Website fine — invisible in AI search"],
  },
  "Not sure — advise me": {
    question: "What is your biggest headache right now?",
    options: ["Empty slots in the calendar", "Calls go unanswered", "Patients don't come back", "New patients can't find us", "No-shows and late cancellations"],
  },
};

// "Not sure" branch: recommend the matching first fix from their headache.
export const ADVISE_RECOMMENDATION: Record<string, string> = {
  "Empty slots in the calendar": "Start with patient reactivation + booking follow-up — fill slots from patients you already have.",
  "Calls go unanswered": "Start with missed-call rescue — every unanswered call gets a text back in seconds.",
  "Patients don't come back": "Start with the Reactivation Sprint — bring back lapsed patients from your own list.",
  "New patients can't find us": "Start with clinic website + Google/AI visibility — be found where patients search.",
  "No-shows and late cancellations": "Start with smart reminders + waitlist refill — cancelled slots get offered automatically.",
};

// Step 3 personalization (2026-12-27): instead of the same generic size
// question for everyone, frame it around their category, the pain volume
// they just told us, and timing — while still capturing clinic size.
export function step3Copy(need: string, detail: string): { question: string; sub: string; labels: Record<string, string> } {
  switch (need) {
    case "Missed calls answered":
      return {
        question: `${detail} missed calls — how many locations need that cover?`,
        sub: "At that volume, every week without text-back is patients booking elsewhere. We can demo the rescue flow on your own number first.",
        labels: { "1 location": "1 location — one front desk to rescue", "2–3 locations": "2–3 locations — cover every front desk", "4+ locations": "4+ locations — one system, every site" },
      };
    case "More bookings + follow-up":
      return {
        question: "How many locations should reply in seconds, not hours?",
        sub: `You said: ${detail}. Speed-to-lead is the fix — instant reply, booking, reminders. How wide should we roll it out?`,
        labels: { "1 location": "1 location — start with this clinic", "2–3 locations": "2–3 locations — same follow-up everywhere", "4+ locations": "4+ locations — one follow-up engine" },
      };
    case "Bring back past patients":
      return {
        question: "How many locations will those returning patients book into?",
        sub: `With ${detail.toLowerCase()}, even a small response fills real slots. Tell us the footprint and we scope the sprint.`,
        labels: { "1 location": "1 location — fill this calendar", "2–3 locations": "2–3 locations — segment by site", "4+ locations": "4+ locations — phased by location" },
      };
    case "Clinic website / Google visibility":
      return {
        question: "How many locations need to be found first?",
        sub: `Starting point: ${detail}. Visibility compounds over months, so the sooner the base is fixed, the sooner patients find you.`,
        labels: { "1 location": "1 location — one strong local presence", "2–3 locations": "2–3 locations — a page and profile per site", "4+ locations": "4+ locations — location system, not thin pages" },
      };
    default:
      return {
        question: "How many locations are we solving this for?",
        sub: detail ? `Biggest headache: ${detail.toLowerCase()}. We will recommend the first fix for your size — no generic package.` : "We will recommend the first fix for your size — no generic package.",
        labels: { "1 location": "1 location", "2–3 locations": "2–3 locations", "4+ locations": "4+ locations" },
      };
  }
}

type ContactType = "whatsapp" | "email";

const validContact = (type: ContactType, value: string) =>
  type === "email"
    ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
    : value.replace(/\D/g, "").length >= 7 && value.replace(/\D/g, "").length <= 15;

export function ClinicIntakeForm({ embedded = false, onDone }: { embedded?: boolean; onDone?: () => void }) {
  const [step, setStep] = useState(1);
  const [need, setNeed] = useState("");
  const [detail, setDetail] = useState("");
  const [size, setSize] = useState("");
  const [contactType, setContactType] = useState<ContactType>("whatsapp");
  const [contact, setContact] = useState("");
  const [name, setName] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [autoReply, setAutoReply] = useState<string>("");
  const [reminderConsent, setReminderConsent] = useState(false);
  const partialSentRef = useRef<string>("");

  // Abandoned-form capture (consent-first): only if the visitor ticks the
  // reminder box AND typed a valid contact but has not submitted after
  // 30s idle, send one partial lead so we can remind them. No consent or
  // no valid contact = nothing is captured, ever.
  useEffect(() => {
    if (sent || submitting || !reminderConsent || step !== 4) return;
    if (!validContact(contactType, contact)) return;
    const key = `${contactType}:${contact.trim()}`;
    if (partialSentRef.current === key) return;
    const t = window.setTimeout(() => {
      partialSentRef.current = key;
      fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          kind: "clinic-intake-partial", consent: true,
          need, detail, size, contactType, contact: contact.trim(),
          name: name.trim(), page: window.location.pathname, website: "",
        }),
      }).catch(() => { /* reminder capture is best-effort */ });
    }, 30000);
    return () => window.clearTimeout(t);
  }, [sent, submitting, reminderConsent, step, contactType, contact, need, detail, size, name]);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const interactedRef = useRef(false);
  // Never focus on first mount: the embedded form sits near the footer, and
  // focusing its heading scrolls the whole page to the bottom on open
  // (mobile + desktop). Only move focus after the visitor picks a step,
  // and even then without scrolling.
  useEffect(() => {
    if (!interactedRef.current) return;
    headingRef.current?.focus({ preventScroll: true });
  }, [step, sent]);

  const choose = (value: string) => {
    interactedRef.current = true;
    if (step === 1) { setNeed(value); setDetail(""); }
    else if (step === 2) setDetail(value);
    else setSize(value);
    window.setTimeout(() => setStep((s) => Math.min(4, s + 1)), 180);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validContact(contactType, contact)) {
      toast({ title: contactType === "email" ? "Enter a valid email" : "Enter a valid WhatsApp number with country code", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const resp = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "clinic-intake",
          need, detail, size, contactType,
          contact: contact.trim(),
          name: name.trim(), consent: reminderConsent,
          page: window.location.pathname,
          website,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || data?.error) throw new Error(data?.error || "Failed to send");
      setAutoReply(typeof data?.autoReply === "string" ? data.autoReply : "");
      setSent(true);
    } catch {
      toast({ title: "Couldn't send", description: "Please try again or message us on WhatsApp.", variant: "destructive" });
    } finally { setSubmitting(false); }
  };

  const waText = encodeURIComponent(`Hi Xavan Solutions, I need: ${need}. ${detail}. Clinic size: ${size}. Please reply here.`);

  if (sent) return (
    <div className="text-center py-6" role="status">
      <CheckCircle2 className="w-12 h-12 mx-auto text-neon-emerald" />
      <h3 ref={headingRef} tabIndex={-1} className="mt-4 text-xl font-heading font-bold outline-none">Got it — thank you.</h3>
      {need === "Not sure — advise me" && ADVISE_RECOMMENDATION[detail] && (
        <p className="mt-3 text-sm rounded-lg border border-neon-emerald/40 bg-neon-emerald/10 px-4 py-3 text-left">
          <strong>Our first recommendation:</strong> {ADVISE_RECOMMENDATION[detail]}
        </p>
      )}
      <p className="mt-2 text-sm text-muted-foreground">
        {contactType === "email" && autoReply === "sent"
          ? "Instant auto-reply sent to your email (check spam/promotions if you don't see it), and our team has been notified right now."
          : contactType === "email" && autoReply === "failed"
            ? "Our team has been notified right now and will reply to your email personally. Want to talk sooner?"
            : "Our team has been notified right now. Want to talk sooner?"}
      </p>
      <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`} target="_blank" rel="noopener noreferrer" className="btn-neon mt-5 inline-flex items-center gap-2 min-h-[44px]">
        <MessageCircle size={18} /> Continue on WhatsApp
      </a>
      {onDone && <button onClick={onDone} className="block mx-auto mt-3 text-sm text-muted-foreground underline underline-offset-4 min-h-[44px]">Close</button>}
    </div>
  );

  const detailStep = INTAKE_DETAILS[need];
  const options = step === 1 ? INTAKE_NEEDS : step === 2 ? (detailStep?.options ?? []) : INTAKE_SIZES;
  const selected = step === 1 ? need : step === 2 ? detail : size;
  const step3 = step3Copy(need, detail);
  const stepQuestion = step === 1 ? "What does your clinic need most?" : step === 2 ? (detailStep?.question ?? "") : step3.question;

  return (
    <form onSubmit={submit} aria-label="Clinic intake, 4 quick steps" className={embedded ? "" : ""}>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Step {step} of 4{step === 4 ? " — almost done" : ""}</span><span>About 20 seconds</span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={4} aria-label={`Step ${step} of 4`}>
        <motion.div className="h-full bg-neon-emerald rounded-full" animate={{ width: `${(step / 4) * 100}%` }} transition={{ duration: 0.35 }} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }}>
          {step < 4 ? (
            <>
              <h3 ref={headingRef} tabIndex={-1} className="mt-5 text-lg sm:text-xl font-heading font-bold outline-none">
                {stepQuestion}
              </h3>
              {step === 3 && <p className="mt-1.5 text-sm text-muted-foreground">{step3.sub}</p>}
              <div className="mt-4 grid gap-2.5" role="radiogroup" aria-label={step === 1 ? "Clinic need" : step === 2 ? "Clinic detail" : "Clinic size"}>
                {options.map((option) => (
                  <button key={option} type="button" role="radio" aria-checked={selected === option} onClick={() => choose(option)}
                    className={`min-h-[52px] w-full rounded-lg border px-4 py-3 text-left text-sm sm:text-base font-medium transition-colors flex items-center justify-between gap-3 ${selected === option ? "border-neon-emerald bg-neon-emerald/10 text-foreground" : "border-border bg-background/50 text-muted-foreground hover:border-neon-emerald/60 hover:text-foreground"}`}>
                    {step === 3 ? (step3.labels[option] ?? option) : option}<ArrowRight size={17} className="shrink-0 text-neon-emerald" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <h3 ref={headingRef} tabIndex={-1} className="mt-5 text-lg sm:text-xl font-heading font-bold outline-none">Where should we reply?</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{need} · {detail} · {size}. No spam — instant confirmation, then a personal reply.</p>
              <div className="mt-4 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Reply channel">
                {([["whatsapp", "WhatsApp", MessageCircle], ["email", "Email", Mail]] as const).map(([value, label, Icon]) => (
                  <button key={value} type="button" role="radio" aria-checked={contactType === value} onClick={() => setContactType(value)}
                    className={`min-h-[48px] rounded-lg border px-3 font-semibold text-sm flex items-center justify-center gap-2 ${contactType === value ? "border-neon-emerald bg-neon-emerald/10" : "border-border text-muted-foreground"}`}>
                    <Icon size={17} />{label}
                  </button>
                ))}
              </div>
              <label className="block mt-4 text-sm font-medium" htmlFor={embedded ? "intake-contact-embedded" : "intake-contact-global"}>
                {contactType === "whatsapp" ? "WhatsApp number (with country code)" : "Email address"}
              </label>
              <input id={embedded ? "intake-contact-embedded" : "intake-contact-global"} value={contact} onChange={(e) => setContact(e.target.value)}
                type={contactType === "email" ? "email" : "tel"} inputMode={contactType === "email" ? "email" : "tel"}
                autoComplete={contactType === "email" ? "email" : "tel"}
                placeholder={contactType === "email" ? "you@yourclinic.com" : "+1 555 000 1234"} maxLength={255} required
                className="mt-2 w-full min-h-[52px] rounded-lg border border-border bg-background/60 px-4 text-base focus:border-neon-emerald focus:outline-none" />
              <label className="block mt-3 text-sm text-muted-foreground" htmlFor={embedded ? "intake-name-embedded" : "intake-name-global"}>Your name / clinic <span>(optional)</span></label>
              <input id={embedded ? "intake-name-embedded" : "intake-name-global"} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={100}
                className="mt-2 w-full min-h-[48px] rounded-lg border border-border bg-background/60 px-4 text-base focus:border-neon-emerald focus:outline-none" />
              <label className="mt-4 flex items-start gap-2.5 text-sm text-muted-foreground cursor-pointer min-h-[44px]">
                <input type="checkbox" checked={reminderConsent} onChange={(e) => setReminderConsent(e.target.checked)} className="mt-0.5 w-5 h-5 shrink-0 accent-emerald-600" />
                <span>If I don't finish, send me one reminder to complete this. <span className="text-xs">(Optional — no spam, stop anytime.)</span></span>
              </label>
              <input value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <button type="submit" disabled={submitting} className="btn-neon mt-5 w-full min-h-[52px] flex items-center justify-center gap-2 disabled:opacity-50">
                {submitting ? <><Loader2 size={17} className="animate-spin" /> Sending…</> : <>Send — instant confirmation <ArrowRight size={17} /></>}
              </button>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {step > 1 && (
        <button type="button" onClick={() => setStep((s) => s - 1)} className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground min-h-[44px]">
          <ArrowLeft size={15} /> Back
        </button>
      )}
    </form>
  );
}

const ClinicIntakeWidget = memo(() => {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    if (open) { document.addEventListener("keydown", onKey); document.body.style.overflow = "hidden"; }
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <motion.button initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} whileTap={{ scale: 0.96 }} onClick={() => setOpen(true)}
        className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] sm:bottom-6 left-0 right-0 mx-auto w-fit max-w-[calc(100vw-8.5rem)] sm:max-w-none z-50 min-h-[44px] sm:min-h-[48px] rounded-full bg-primary text-primary-foreground border border-primary/70 shadow-elegant px-3.5 sm:px-5 font-heading font-semibold text-[13px] sm:text-sm flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap"
        aria-haspopup="dialog" aria-label="Start clinic intake, 4 quick steps">
        <ClipboardList size={18} /><span className="sm:hidden">Book Demo · 20s</span><span className="hidden sm:inline">Book a Clinic Demo · 20s</span>
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] bg-background/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-6" onClick={() => setOpen(false)}>
            <motion.div role="dialog" aria-modal="true" aria-label="Clinic intake" initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 32 }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }} onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-xl border border-border bg-card shadow-elegant p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-neon-emerald font-semibold">Dental & aesthetic clinics</p>
                  <h2 className="mt-1 text-xl font-heading font-bold">Tell us in 4 taps</h2>
                </div>
                <button onClick={() => setOpen(false)} aria-label="Close intake" className="min-w-[44px] min-h-[44px] rounded-md border border-border flex items-center justify-center text-muted-foreground hover:text-foreground"><X size={18} /></button>
              </div>
              <div className="mt-4"><ClinicIntakeForm onDone={() => setOpen(false)} /></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
});
ClinicIntakeWidget.displayName = "ClinicIntakeWidget";
export default ClinicIntakeWidget;
