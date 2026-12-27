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

type ContactType = "whatsapp" | "email";

const validContact = (type: ContactType, value: string) =>
  type === "email"
    ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
    : value.replace(/\D/g, "").length >= 7 && value.replace(/\D/g, "").length <= 15;

export function ClinicIntakeForm({ embedded = false, onDone }: { embedded?: boolean; onDone?: () => void }) {
  const [step, setStep] = useState(1);
  const [need, setNeed] = useState("");
  const [size, setSize] = useState("");
  const [contactType, setContactType] = useState<ContactType>("whatsapp");
  const [contact, setContact] = useState("");
  const [name, setName] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [autoReply, setAutoReply] = useState<string>("");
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
    if (step === 1) setNeed(value); else setSize(value);
    window.setTimeout(() => setStep((s) => Math.min(3, s + 1)), 180);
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
          need, size, contactType,
          contact: contact.trim(),
          name: name.trim(),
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

  const waText = encodeURIComponent(`Hi Xavan Solutions, I need: ${need}. Clinic size: ${size}. Please reply here.`);

  if (sent) return (
    <div className="text-center py-6" role="status">
      <CheckCircle2 className="w-12 h-12 mx-auto text-neon-emerald" />
      <h3 ref={headingRef} tabIndex={-1} className="mt-4 text-xl font-heading font-bold outline-none">Got it — thank you.</h3>
      <p className="mt-2 text-sm text-muted-foreground">
        {contactType === "email" && autoReply === "sent"
          ? "Instant auto-reply sent to your email, and our team has been notified right now."
          : "Our team has been notified right now. Want to talk sooner?"}
      </p>
      <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`} target="_blank" rel="noopener noreferrer" className="btn-neon mt-5 inline-flex items-center gap-2 min-h-[44px]">
        <MessageCircle size={18} /> Continue on WhatsApp
      </a>
      {onDone && <button onClick={onDone} className="block mx-auto mt-3 text-sm text-muted-foreground underline underline-offset-4 min-h-[44px]">Close</button>}
    </div>
  );

  const options = step === 1 ? INTAKE_NEEDS : INTAKE_SIZES;
  const selected = step === 1 ? need : size;

  return (
    <form onSubmit={submit} aria-label="Clinic intake, 3 quick steps" className={embedded ? "" : ""}>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Step {step} of 3{step === 3 ? " — almost done" : ""}</span><span>About 20 seconds</span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={3} aria-label={`Step ${step} of 3`}>
        <motion.div className="h-full bg-neon-emerald rounded-full" animate={{ width: `${(step / 3) * 100}%` }} transition={{ duration: 0.35 }} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }}>
          {step < 3 ? (
            <>
              <h3 ref={headingRef} tabIndex={-1} className="mt-5 text-lg sm:text-xl font-heading font-bold outline-none">
                {step === 1 ? "What does your clinic need most?" : "How big is your clinic?"}
              </h3>
              <div className="mt-4 grid gap-2.5" role="radiogroup" aria-label={step === 1 ? "Clinic need" : "Clinic size"}>
                {options.map((option) => (
                  <button key={option} type="button" role="radio" aria-checked={selected === option} onClick={() => choose(option)}
                    className={`min-h-[52px] w-full rounded-lg border px-4 py-3 text-left text-sm sm:text-base font-medium transition-colors flex items-center justify-between gap-3 ${selected === option ? "border-neon-emerald bg-neon-emerald/10 text-foreground" : "border-border bg-background/50 text-muted-foreground hover:border-neon-emerald/60 hover:text-foreground"}`}>
                    {option}<ArrowRight size={17} className="shrink-0 text-neon-emerald" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <h3 ref={headingRef} tabIndex={-1} className="mt-5 text-lg sm:text-xl font-heading font-bold outline-none">Where should we reply?</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{need} · {size}. No spam — instant confirmation, then a personal reply.</p>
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
        className="fixed bottom-24 sm:bottom-6 left-0 right-0 mx-auto w-fit z-50 min-h-[48px] rounded-full bg-primary text-primary-foreground border border-primary/70 shadow-elegant px-4 sm:px-5 font-heading font-semibold text-sm flex items-center gap-2 whitespace-nowrap"
        aria-haspopup="dialog" aria-label="Start clinic intake, 3 quick steps">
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
                  <h2 className="mt-1 text-xl font-heading font-bold">Tell us in 3 taps</h2>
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
