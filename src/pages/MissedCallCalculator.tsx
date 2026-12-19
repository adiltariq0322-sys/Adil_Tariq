import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Calculator, PhoneMissed } from "lucide-react";
import Navbar from "@/components/portfolio/Navbar";
import Footer from "@/components/portfolio/Footer";
import ParticleField from "@/components/portfolio/ParticleField";

// Free missed-call calculator (2026-12-19 competitor study): owners enter
// their own numbers and see an honest estimate — formula printed on the
// page, no invented statistics, no email gate.

const TITLE = "Missed Call Calculator — What Unanswered Calls Cost You | Xavan Solutions";
const DESCRIPTION =
  "Free missed call calculator: enter your calls per day, missed-call rate and average job value to estimate the revenue unanswered calls cost your business each month.";

const faqs = [
  {
    q: "How is the missed-call estimate calculated?",
    a: "Calls per day × missed-call percentage × 30 days gives missed calls per month. That is multiplied by the share of missed callers who would have booked, then by your average job or booking value. Every input is yours — change them and the estimate changes with them.",
  },
  {
    q: "Is this my exact loss?",
    a: "No. It is an estimate built from your own numbers, meant to size the problem before you spend anything. Your real figure depends on how many missed callers call back, book online, or choose a competitor instead.",
  },
  {
    q: "What counts as a missed call?",
    a: "Any call nobody answers in time: busy front desk, lunch break, after hours, weekends, or a second call while the first is still going. Count a normal busy week, not your quietest day.",
  },
  {
    q: "How do I stop losing these calls?",
    a: "Two proven layers: an AI receptionist that answers and books every call, and missed-call text-back that texts unanswered callers within seconds. Pricing is published on our pricing page — compare it against your estimate above.",
  },
];

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function Field({
  label,
  hint,
  value,
  setValue,
  min,
  max,
  step = 1,
  suffix,
}: {
  label: string;
  hint: string;
  value: number;
  setValue: (n: number) => void;
  min: number;
  max: number;
  step?: number;
  suffix: string;
}) {
  return (
    <div>
      <label className="font-heading font-semibold text-sm flex items-baseline justify-between gap-3">
        <span>{label}</span>
        <span className="flex items-center gap-1">
          <input
            type="number"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => setValue(Math.min(max, Math.max(min, Number(e.target.value) || min)))}
            className="w-24 rounded-lg border border-border bg-background px-3 py-2 text-right font-heading"
            aria-label={label}
          />
          <span className="text-muted-foreground text-xs">{suffix}</span>
        </span>
      </label>
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => setValue(Number(e.target.value))}
        className="w-full mt-3 accent-[#c6a15b]"
        aria-label={`${label} slider`}
      />
      <p className="text-muted-foreground text-xs mt-1">{hint}</p>
    </div>
  );
}

const MissedCallCalculator = () => {
  const [callsPerDay, setCallsPerDay] = useState(20);
  const [missedPct, setMissedPct] = useState(25);
  const [jobValue, setJobValue] = useState(250);
  const [bookPct, setBookPct] = useState(40);

  useEffect(() => {
    document.title = TITLE;
    const setMeta = (selector: string, attr: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, content);
    };
    setMeta('meta[name="description"]', "content", DESCRIPTION);
    setMeta('meta[property="og:title"]', "content", TITLE);
    setMeta('meta[property="og:description"]', "content", DESCRIPTION);
    setMeta('meta[property="og:url"]', "content", "https://xavansolutions.com/missed-call-calculator");
    setMeta('meta[name="twitter:title"]', "content", TITLE);
    setMeta('meta[name="twitter:description"]', "content", DESCRIPTION);
    setMeta('link[rel="canonical"]', "href", "https://xavansolutions.com/missed-call-calculator");
  }, []);

  const result = useMemo(() => {
    const missedPerMonth = callsPerDay * (missedPct / 100) * 30;
    const lostBookings = missedPerMonth * (bookPct / 100);
    const monthly = lostBookings * jobValue;
    return { missedPerMonth, lostBookings, monthly, yearly: monthly * 12 };
  }, [callsPerDay, missedPct, jobValue, bookPct]);

  return (
    <div className="min-h-screen bg-background text-foreground font-body overflow-x-hidden">
      <ParticleField />
      <Navbar />
      <main className="relative z-10 max-w-4xl mx-auto px-4 md:px-8 pt-28 sm:pt-32 pb-20">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
          <p className="flex items-center gap-2 text-secondary font-heading font-semibold text-sm">
            <Calculator size={16} /> Free tool — no email needed
          </p>
          <h1 className="font-heading font-bold text-4xl sm:text-5xl leading-tight mt-3">
            Missed call calculator: what unanswered calls cost you
          </h1>
          <p className="text-muted-foreground mt-5 leading-relaxed text-base sm:text-lg">
            Every unanswered call is a customer deciding between you and the next name on the
            list. Put in your own numbers — calls per day, how many go unanswered, and what a
            booking is worth — and see an honest estimate of the revenue at risk each month.
          </p>
        </motion.div>

        <section className="glass-card rounded-2xl p-6 sm:p-8 mt-10 grid md:grid-cols-2 gap-8">
          <div className="space-y-7">
            <Field
              label="Calls per day"
              hint="A normal busy day, including after-hours calls."
              value={callsPerDay}
              setValue={setCallsPerDay}
              min={1}
              max={200}
              suffix="calls"
            />
            <Field
              label="Calls that go unanswered"
              hint="Busy front desk, lunch, evenings, weekends — it adds up."
              value={missedPct}
              setValue={setMissedPct}
              min={0}
              max={90}
              suffix="%"
            />
            <Field
              label="Average job / booking value"
              hint="What one booked customer is worth on average."
              value={jobValue}
              setValue={setJobValue}
              min={10}
              max={5000}
              step={10}
              suffix="USD"
            />
            <Field
              label="Missed callers who would have booked"
              hint="Your honest guess — not every caller becomes a customer."
              value={bookPct}
              setValue={setBookPct}
              min={5}
              max={100}
              suffix="%"
            />
          </div>

          <div className="rounded-2xl border border-border p-6 flex flex-col justify-center">
            <p className="flex items-center gap-2 text-muted-foreground text-sm">
              <PhoneMissed size={16} className="text-secondary" /> Estimated revenue at risk
            </p>
            <p className="font-heading font-bold text-4xl sm:text-5xl mt-3" aria-live="polite">
              {money(result.monthly)}
              <span className="text-lg text-muted-foreground font-semibold"> /month</span>
            </p>
            <p className="text-muted-foreground mt-2">
              About {money(result.yearly)} a year, from roughly{" "}
              {Math.round(result.missedPerMonth)} missed calls and{" "}
              {Math.round(result.lostBookings)} lost bookings a month.
            </p>
            <p className="text-muted-foreground text-xs mt-4 leading-relaxed">
              Estimate only: calls/day × missed % × 30 days × booking % × average value.
              Your real figure depends on callbacks and online bookings — the point is to
              size the problem with your numbers, not ours.
            </p>
            <div className="flex flex-wrap gap-3 mt-6">
              <Link to="/quote" target="_blank" rel="noopener noreferrer" className="btn-neon inline-flex items-center gap-2 text-sm font-heading font-semibold">
                Stop the leak <ArrowRight size={16} />
              </Link>
              <Link
                to="/pricing" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-heading font-semibold border border-border rounded-full px-5 py-2.5 hover:border-secondary transition-colors"
              >
                See pricing
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-heading font-bold text-2xl sm:text-3xl">Compare it with the fix</h2>
          <p className="text-muted-foreground mt-4 leading-relaxed">
            Our AI receptionist starts at $497 setup + $199/month, and missed-call text-back
            at $99–$149/month — full numbers on the{" "}
            <Link to="/pricing" target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">pricing page</Link>.
            If your estimate above is bigger than that, one recovered booking a month can
            cover the service. Run your own numbers again with a lower booking percentage —
            the honest version is the one to decide on.
          </p>
          <ul className="mt-5 space-y-2">
            {[
              ["AI receptionist for med spas", "/ai-receptionist-for-med-spas"],
              ["AI receptionist for law firms", "/ai-receptionist-for-law-firms"],
              ["Dental answering service", "/dental-answering-service"],
              ["Missed call text back", "/missed-call-text-back"],
              ["AI receptionist cost, explained", "/ai-receptionist-cost"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link to={href} target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-14">
          <h2 className="font-heading font-bold text-2xl sm:text-3xl">Common questions</h2>
          <div className="mt-6 space-y-6">
            {faqs.map((faq) => (
              <div key={faq.q}>
                <h3 className="font-heading font-semibold text-lg">{faq.q}</h3>
                <p className="text-muted-foreground mt-2 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default MissedCallCalculator;
