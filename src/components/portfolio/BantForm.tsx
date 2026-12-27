import { useState } from "react";
import { motion } from "framer-motion";
import {
  CalendarCheck,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Send,
} from "lucide-react";
import { Phone } from "@lucasmarkes/hairline/react";
import { toast } from "@/hooks/use-toast";
import { WHATSAPP_NUMBER } from "@/data/quote";

// Design notes (2026-12-04): Hallmark theme Furrow (dealt 3/3,
// modern-minimal) applied in the site's own tokens — brand colors unchanged;
// Unslop pass applied (sentence case, no tracked labels, no transition-all,
// focus-visible rings on fields). The Hairline Phone figure marks the booking
// moment: a phone in layers that answers the cursor.

// Calendly event link — created 2026-12-04 via Google sign-in
// (adiltariq0322@gmail.com, free plan). Event: "Free 15-min call",
// 15 minutes, Asia/Karachi, Mon–Fri 9am–5pm, Google Meet.
const CALENDLY_URL = "https://calendly.com/adil-tariq-ai/free-15-min-call";

// BANT = Budget, Authority, Need, Timeline (Saddam Hasan one-page funnel).
export type BantNeedId =
  | "website"
  | "ai-agent"
  | "automation"
  | "seo"
  | "mobile-app";

const NEEDS: { id: BantNeedId; label: string }[] = [
  { id: "website", label: "Business website" },
  { id: "ai-agent", label: "AI agent (chatbot or voice)" },
  { id: "automation", label: "Business automation" },
  { id: "seo", label: "SEO" },
  { id: "mobile-app", label: "Mobile app (Flutter)" },
];

// Budget bands follow Adil's real starting prices (website from $1,000,
// chatbot from $500 setup, automation from $300, SEO from $500/mo) without
// restating any unconfirmed figure as fact.
const BUDGETS = [
  { id: "under-500", label: "Under $500" },
  { id: "500-1000", label: "$500 – $1,000" },
  { id: "1000-2500", label: "$1,000 – $2,500" },
  { id: "2500-5000", label: "$2,500 – $5,000" },
  { id: "5000-plus", label: "$5,000+" },
];

const TIMELINES = [
  { id: "asap", label: "As soon as possible" },
  { id: "2-weeks", label: "Within 2 weeks" },
  { id: "month", label: "Within a month" },
  { id: "1-3-months", label: "In 1–3 months" },
  { id: "exploring", label: "Just exploring for now" },
];

// Preferred call time (Pakistan time) — matches the Calendly hours
// (Mon–Fri 9am–5pm) so even a lead who never books a slot tells Adil
// when to call.
const CALL_TIMES = [
  { id: "morning", label: "Morning (9 AM–12 PM)" },
  { id: "afternoon", label: "Afternoon (12–3 PM)" },
  { id: "evening", label: "Evening (3–5 PM)" },
];

interface BantFormProps {
  serviceName: string;
  tierName: string;
  estimate: string;
  defaultNeed?: BantNeedId;
}

const optionBtn = (active: boolean) =>
  `text-left rounded-lg border px-4 py-3 transition-colors duration-200 active:translate-y-px min-h-[44px] text-sm font-body ${
    active
      ? "border-secondary bg-secondary/10 shadow-elegant"
      : "border-border bg-card hover:border-secondary/50"
  }`;

const BantForm = ({ serviceName, tierName, estimate, defaultNeed = "website" }: BantFormProps) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [business, setBusiness] = useState("");
  const [need, setNeed] = useState<BantNeedId>(defaultNeed);
  const [budget, setBudget] = useState("");
  const [authority, setAuthority] = useState("");
  const [decisionMaker, setDecisionMaker] = useState("");
  const [timeline, setTimeline] = useState("");
  const [callTime, setCallTime] = useState("");
  const [details, setDetails] = useState("");
  const [hearAbout, setHearAbout] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    if (!name.trim() || !email.trim()) {
      toast({ title: "Please add your name and email", variant: "destructive" });
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast({ title: "Please enter a valid email address", variant: "destructive" });
      return false;
    }
    if (!budget || !authority || !timeline || !callTime) {
      toast({ title: "Please answer the budget, decision, timing and call-time questions", variant: "destructive" });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const needLabel = NEEDS.find((n) => n.id === need)?.label ?? need;
    const budgetLabel = BUDGETS.find((b) => b.id === budget)?.label ?? budget;
    const timelineLabel = TIMELINES.find((t) => t.id === timeline)?.label ?? timeline;
    const callTimeLabel = CALL_TIMES.find((t) => t.id === callTime)?.label ?? callTime;
    const authorityLabel =
      authority === "yes"
        ? "Yes — I decide"
        : `No — ${decisionMaker.trim() ? `${decisionMaker.trim()} decides` : "someone else decides"}`;

    const message = [
      "BANT-qualified quote request from the /quote page.",
      "",
      `Estimate shown on site: ${serviceName} — ${tierName}, ${estimate}`,
      "",
      `Need: ${needLabel}`,
      `Budget: ${budgetLabel}`,
      `Decision-maker: ${authorityLabel}`,
      `Timeline: ${timelineLabel}`,
      `Preferred call time: ${callTimeLabel} Pakistan time (Mon–Fri)`,
      `Business: ${business.trim() || "—"}`,
      `How did you hear about us: ${hearAbout || "—"}`,
      "",
      "Details:",
      details.trim() || "—",
    ].join("\n");

    setIsSubmitting(true);
    try {
      // Same path as the contact form: POST /api/contact -> Resend to Adil.
      const resp = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: `Quote request: ${needLabel} — budget ${budgetLabel}`,
          message,
          hearAbout: hearAbout || undefined,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || (data as { error?: string })?.error) {
        throw new Error((data as { error?: string })?.error || "Failed to send");
      }
      toast({ title: (data as { autoReply?: string })?.autoReply === "sent" ? "Request sent — instant confirmation on its way." : "Request sent — our team is notified and will reply personally." });
      setSubmitted(true);
    } catch (err) {
      console.error("BANT form error:", err);
      toast({
        title: "Couldn't send your request",
        description: "Please try again or reach out on WhatsApp.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-lg border border-secondary/40 bg-card p-6 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 shrink-0 text-secondary mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="font-heading font-semibold text-lg sm:text-xl">
              Thank you, {name.trim().split(" ")[0] || "friend"}, your request is in.
            </h3>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              You get an instant confirmation and our team is notified immediately. The fastest
              way forward is a free 15-minute call. Pick a time below and we
              confirm the final price live, never by email.
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-col sm:flex-row gap-5">
          <Phone
            className="h-28 w-28 shrink-0 self-center"
            intensity={0.6}
            theme="light"
            label="A phone in layers — the free call, booked"
          />
          <div className="min-w-0 flex-1">
            <h4 className="font-heading font-semibold text-base sm:text-lg mb-3 flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-secondary" aria-hidden="true" />
              Book your free 15-min call
            </h4>
          {CALENDLY_URL === "CALENDLY_URL_TO_REPLACE" ? (
            <div className="rounded-lg border border-dashed border-secondary/50 bg-secondary/5 p-5 sm:p-6 text-center">
              <p className="text-sm font-heading font-semibold">
                Calendly booking opens here
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
                Adil&apos;s Calendly link goes here. It hasn&apos;t been added
                yet, so no booking widget is shown. Meanwhile, WhatsApp works
                right now:
              </p>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-12 rounded-sm bg-secondary px-6 mt-4 font-heading font-semibold text-secondary-foreground hover:opacity-90 transition-opacity"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Book the call on WhatsApp
              </a>
            </div>
          ) : (
            <>
              <div className="rounded-lg overflow-hidden border border-border">
                <iframe
                  title="Book a free 15-minute call with Adil"
                  src={CALENDLY_URL}
                  className="w-full border-0"
                  style={{ minHeight: 630 }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                Having trouble with the booking box?{" "}
                <a
                  href={CALENDLY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-secondary underline underline-offset-2"
                >
                  Open Calendly in a new tab
                </a>
                .
              </p>
            </>
          )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-6 text-xs sm:text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground transition-colors min-h-[44px]"
        >
          Send another request
        </button>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-border bg-card p-6 sm:p-8 space-y-7"
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="bant-name" className="block text-sm font-heading font-semibold mb-2">
            Your name *
          </label>
          <input
            id="bant-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            placeholder="Jane Smith"
            className="w-full bg-transparent border border-border rounded-lg px-4 py-3 text-sm text-foreground focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/60 transition-colors"
          />
        </div>
        <div>
          <label htmlFor="bant-email" className="block text-sm font-heading font-semibold mb-2">
            Email *
          </label>
          <input
            id="bant-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={255}
            placeholder="jane@company.com"
            className="w-full bg-transparent border border-border rounded-lg px-4 py-3 text-sm text-foreground focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/60 transition-colors"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="bant-business" className="block text-sm font-heading font-semibold mb-2">
            Business name <span className="text-muted-foreground font-body font-normal">(optional)</span>
          </label>
          <input
            id="bant-business"
            type="text"
            value={business}
            onChange={(e) => setBusiness(e.target.value)}
            maxLength={100}
            placeholder="Smith Dental Clinic"
            className="w-full bg-transparent border border-border rounded-lg px-4 py-3 text-sm text-foreground focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/60 transition-colors"
          />
        </div>
      </div>

      <fieldset>
        <legend className="text-sm font-heading font-semibold mb-2">
          What do you need? *
        </legend>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {NEEDS.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setNeed(n.id)}
              aria-pressed={need === n.id}
              className={optionBtn(need === n.id)}
            >
              {n.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-heading font-semibold mb-2">
          What budget have you set aside? *
        </legend>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {BUDGETS.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBudget(b.id)}
              aria-pressed={budget === b.id}
              className={optionBtn(budget === b.id)}
            >
              {b.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-heading font-semibold mb-2">
          Are you the one who decides on this? *
        </legend>
        <div className="grid grid-cols-2 gap-2 max-w-md">
          <button
            type="button"
            onClick={() => setAuthority("yes")}
            aria-pressed={authority === "yes"}
            className={optionBtn(authority === "yes")}
          >
            Yes, I decide
          </button>
          <button
            type="button"
            onClick={() => setAuthority("no")}
            aria-pressed={authority === "no"}
            className={optionBtn(authority === "no")}
          >
            No, someone else
          </button>
        </div>
        {authority === "no" && (
          <div className="mt-3 max-w-md">
            <label htmlFor="bant-decider" className="block text-sm text-muted-foreground mb-2">
              Who makes the final decision? (optional)
            </label>
            <input
              id="bant-decider"
              type="text"
              value={decisionMaker}
              onChange={(e) => setDecisionMaker(e.target.value)}
              maxLength={100}
              placeholder="e.g. my business partner"
              className="w-full bg-transparent border border-border rounded-lg px-4 py-3 text-sm text-foreground focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/60 transition-colors"
            />
          </div>
        )}
      </fieldset>

      <fieldset>
        <legend className="text-sm font-heading font-semibold mb-2">
          When do you want to start? *
        </legend>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {TIMELINES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTimeline(t.id)}
              aria-pressed={timeline === t.id}
              className={optionBtn(timeline === t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-heading font-semibold mb-2">
          Preferred call time <span className="text-muted-foreground font-body font-normal">(Pakistan time, Mon–Fri) *</span>
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {CALL_TIMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCallTime(t.id)}
              aria-pressed={callTime === t.id}
              className={optionBtn(callTime === t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="bant-hear-about" className="block text-sm font-heading font-semibold mb-2">
          How did you hear about us? <span className="text-muted-foreground font-body font-normal">(optional)</span>
        </label>
        <select
          id="bant-hear-about"
          value={hearAbout}
          onChange={(e) => setHearAbout(e.target.value)}
          className="w-full max-w-md bg-transparent border border-border rounded-lg px-4 py-3 text-sm text-foreground focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/60 transition-colors min-h-[44px]"
        >
          <option value="">Select one</option>
          {["ChatGPT", "Perplexity", "Google AI", "Google search", "LinkedIn", "Referral", "Other"].map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="bant-details" className="block text-sm font-heading font-semibold mb-2">
          Anything else we should know? <span className="text-muted-foreground font-body font-normal">(optional)</span>
        </label>
        <textarea
          id="bant-details"
          rows={3}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          maxLength={2000}
          placeholder="e.g. I already have a website but it brings no customers…"
          className="w-full bg-transparent border border-border rounded-lg px-4 py-3 text-sm text-foreground focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/60 transition-colors resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center justify-center gap-2 min-h-12 rounded-sm bg-secondary px-6 font-heading font-semibold text-secondary-foreground hover:opacity-90 transition-opacity disabled:opacity-50 whitespace-nowrap"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-5 w-5 motion-safe:animate-spin" aria-hidden="true" />
            Sending…
          </>
        ) : (
          <>
            Send my request
            <Send className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
      <p className="text-xs text-muted-foreground">
        No spam, no obligation. Your answers go straight to Adil. The final
        price is confirmed on the free 15-minute call.
      </p>
    </form>
  );
};

export default BantForm;
