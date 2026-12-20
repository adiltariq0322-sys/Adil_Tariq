import { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight, CalendarCheck, Calculator, Languages, MessageCircle,
  PhoneCall, PlayCircle, Plug, ShieldCheck, Sparkles,
} from "lucide-react";
import Navbar from "@/components/portfolio/Navbar";
import Footer from "@/components/portfolio/Footer";
import ParticleField from "@/components/portfolio/ParticleField";
import { TESTIMONIALS } from "@/data/testimonials";

// Trust pages added 2026-12-20 (competitor study: live demo, named
// integrations, Spanish bilingual, labelled case studies). Honesty rules:
// sample demos are labelled SAMPLE, never a real client; integrations are
// named only where the team can actually deliver them; Spanish voice is
// configured and tested on the client's own scripts before go-live, never
// sold as a native-speaker service; case studies carry no invented numbers.

function usePageMeta(title: string, description: string, path: string) {
  useEffect(() => {
    document.title = title;
    const setMeta = (selector: string, attr: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, content);
    };
    setMeta('meta[name="description"]', "content", description);
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[property="og:url"]', "content", `https://xavansolutions.com${path}`);
    setMeta('meta[name="twitter:title"]', "content", title);
    setMeta('meta[name="twitter:description"]', "content", description);
    setMeta('link[rel="canonical"]', "href", `https://xavansolutions.com${path}`);
  }, [title, description, path]);
}

function Shell({
  eyebrow, icon, title, intro, children,
}: {
  eyebrow: string;
  icon: React.ReactNode;
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground font-body overflow-x-hidden">
      <ParticleField />
      <Navbar />
      <main className="relative z-10 max-w-4xl mx-auto px-4 md:px-8 pt-28 sm:pt-32 pb-20">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
          <p className="flex items-center gap-2 text-secondary font-heading font-semibold text-sm">
            {icon} {eyebrow}
          </p>
          <h1 className="font-heading font-bold text-4xl sm:text-5xl leading-tight mt-3">{title}</h1>
          <p className="text-muted-foreground mt-5 leading-relaxed text-base sm:text-lg">{intro}</p>
        </motion.div>
        {children}
        <section className="glass-card rounded-2xl p-6 sm:p-8 mt-14">
          <h2 className="font-heading font-bold text-2xl">See it on your own business first</h2>
          <p className="text-muted-foreground mt-3 leading-relaxed">
            Every engagement starts with a demo built on your own services, prices and booking
            rules — you hear exactly what your customers will hear before you commit. Pricing is
            published plainly: AI receptionist from $497 setup + $199/month, chatbot and
            WhatsApp agent $750 setup + $99/month.
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link to="/quote" target="_blank" rel="noopener noreferrer" className="btn-neon inline-flex items-center gap-2 text-sm font-heading font-semibold">
              Get Instant Pricing <ArrowRight size={16} />
            </Link>
            <a
              href="https://wa.me/923706710778"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-heading font-semibold border border-border rounded-full px-5 py-2.5 hover:border-secondary transition-colors"
            >
              Book a Private Consultation
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="font-heading font-bold text-2xl sm:text-3xl">{title}</h2>
      {children}
    </section>
  );
}

function Cards({ items }: { items: { title: string; body: string }[] }) {
  return (
    <div className="grid sm:grid-cols-2 gap-4 mt-6">
      {items.map((item) => (
        <div key={item.title} className="glass-card rounded-2xl p-5">
          <h3 className="font-heading font-semibold text-lg">{item.title}</h3>
          <p className="text-muted-foreground mt-2 leading-relaxed text-sm">{item.body}</p>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------- /demo --------------------------------- */

export function DemoPage() {
  usePageMeta(
    "AI Receptionist Demo — Try the Sample Before You Buy | Xavan Solutions",
    "Try a clearly labelled sample restaurant booking assistant, run the missed-call calculator with your own numbers, and hear how an AI receptionist answers and books — before you pay anything.",
    "/demo"
  );
  return (
    <Shell
      eyebrow="Try before you buy"
      icon={<PlayCircle size={16} />}
      title="AI receptionist demo: hear it before you commit"
      intro="No sales call needed to judge the quality. Try the sample booking assistant below, run your own numbers through the missed-call calculator, and read exactly how a call flows — then book a private consultation and our team builds the same demo on your own menu, services and booking rules."
    >
      <Section title="Sample demo — restaurant booking assistant">
        <p className="text-muted-foreground mt-4 leading-relaxed">
          This is a <strong className="text-foreground">SAMPLE demo for a fictional restaurant</strong> —
          not a real client, and no real bookings are taken. It shows the conversation your
          guests would have: greeting, table size, date and time, name and phone, confirmation.
          Your version is trained on your own menu, hours, prices and policies.
        </p>
        <div className="glass-card rounded-2xl p-3 sm:p-4 mt-6">
          <iframe
            src="/demo/restaurant/index.html"
            title="Sample restaurant booking assistant demo (fictional restaurant)"
            className="w-full rounded-xl border border-border"
            style={{ height: 640 }}
            loading="lazy"
          />
        </div>
        <p className="text-muted-foreground text-sm mt-3">
          Prefer a full screen?{" "}
          <a href="/demo/restaurant/index.html" target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">
            Open the sample demo in a new tab
          </a>
          .
        </p>
      </Section>

      <Section title="How an AI receptionist call flows">
        <Cards
          items={[
            {
              title: "1. Every call answered",
              body: "Evenings, weekends and the second call while the first is still going — the receptionist answers in your brand's voice, discloses it is an AI assistant, and never leaves a caller on hold.",
            },
            {
              title: "2. Booked, not just noted",
              body: "It checks your calendar, offers real availability, books the appointment or table, and sends the caller a confirmation. On the Standard plan ($997 setup + $349/month) calendar booking is included.",
            },
            {
              title: "3. Questions answered from your facts",
              body: "Hours, prices, services and policies come from your own information — the same source your website chat agent uses — so answers stay consistent everywhere.",
            },
            {
              title: "4. Humans step in when it matters",
              body: "Urgent, sensitive or unusual calls are flagged and handed to your team with the full summary. You stay in control of every exception.",
            },
          ]}
        />
        <p className="text-muted-foreground mt-5 leading-relaxed flex items-start gap-2">
          <PhoneCall size={18} className="text-secondary shrink-0 mt-1" />
          <span>
            A live voice demo number is arranged on your private consultation, configured with
            your own greeting and services — so you judge the real thing, not a generic recording.
            Starter is $497 setup + $199/month; full numbers are on the{" "}
            <Link to="/pricing" target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">pricing page</Link>.
          </span>
        </p>
      </Section>

      <Section title="Run your own numbers first">
        <p className="text-muted-foreground mt-4 leading-relaxed flex items-start gap-2">
          <Calculator size={18} className="text-secondary shrink-0 mt-1" />
          <span>
            The{" "}
            <Link to="/missed-call-calculator" target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">
              missed-call calculator
            </Link>{" "}
            estimates what unanswered calls cost you each month, from your own calls-per-day and
            booking value. No email needed, formula printed on the page, estimate labelled as an
            estimate.
          </span>
        </p>
      </Section>
    </Shell>
  );
}

/* ------------------------------ /integrations ------------------------------ */

export function IntegrationsPage() {
  usePageMeta(
    "Integrations — WhatsApp, Google Calendar, n8n, Zapier & More | Xavan Solutions",
    "Named integrations for Xavan AI receptionists and chat agents: WhatsApp, website chat, Google Calendar booking, and automation through n8n, Make and Zapier — confirmed for your stack before quoting.",
    "/integrations"
  );
  return (
    <Shell
      eyebrow="Named, not generic"
      icon={<Plug size={16} />}
      title="Integrations: where your bookings and enquiries land"
      intro="“Connects to your CRM” is not an answer. These are the tools our team actually builds on, named plainly — and anything not listed here is confirmed for your exact stack on a private consultation before we quote, never promised first and checked later."
    >
      <Section title="Channels your customers already use">
        <Cards
          items={[
            {
              title: "WhatsApp",
              body: "A WhatsApp AI agent replies instantly to customer messages, answers from your own prices and policies, takes bookings and follows up enquiries — handing over to your team the moment a human is needed. Chatbot / WhatsApp agent: $750 setup + $99/month.",
            },
            {
              title: "Website chat",
              body: "The same trained agent on your existing website — no rebuild needed. It answers 24/7, captures leads with name and phone, and books straight into your calendar.",
            },
            {
              title: "Phone calls",
              body: "The AI voice receptionist answers on your existing number through call forwarding for unanswered and after-hours calls, or on a dedicated number if you prefer tracking.",
            },
            {
              title: "Missed-call text-back",
              body: "When a call still goes unanswered, the caller gets a text within seconds and the conversation continues by message. $99–$149/month, or as a safety net beside the receptionist.",
            },
          ]}
        />
      </Section>

      <Section title="Booking and records">
        <Cards
          items={[
            {
              title: "Google Calendar",
              body: "Calendar booking is included on the AI receptionist Standard plan ($997 setup + $349/month): real availability checked live, appointments booked, reminders sent against no-shows.",
            },
            {
              title: "Your CRM, through automation",
              body: "On the Pro plan ($1,500 setup + $549/month) bookings and enquiries update your records automatically. Where your CRM offers an API or webhook, our team connects it through the automation layer below and confirms the exact fields with you first.",
            },
            {
              title: "n8n, Make and Zapier",
              body: "Our automation layer. Lead follow-up, booking confirmations, review requests, invoicing nudges and the repetitive hand-offs between your tools are built as visible workflows you can inspect — not a black box.",
            },
            {
              title: "Email and team alerts",
              body: "Every booking, message and urgent flag can land in your inbox or team chat with the full summary, so nothing depends on someone remembering to check a dashboard.",
            },
          ]}
        />
      </Section>

      <Section title="What we will not claim">
        <p className="text-muted-foreground mt-4 leading-relaxed flex items-start gap-2">
          <ShieldCheck size={18} className="text-secondary shrink-0 mt-1" />
          <span>
            We do not display partner logos we have not earned, and we do not list a named
            integration — legal, dental or otherwise — until it is verified against your exact
            account and plan. Bring your stack to a private consultation; our team confirms what
            connects, what needs a workaround, and what it costs, in writing, before you commit.
            Full pricing is on the{" "}
            <Link to="/pricing" target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">pricing page</Link>.
          </span>
        </p>
      </Section>
    </Shell>
  );
}

/* ------------------------- /bilingual-ai-receptionist ------------------------ */

export function BilingualPage() {
  usePageMeta(
    "Bilingual AI Receptionist — English & Spanish | Xavan Solutions",
    "An AI receptionist and chat agent that serves your customers in English and Spanish: language matched from the first message, bookings confirmed in the caller's language, summaries for your team in English.",
    "/bilingual-ai-receptionist"
  );
  return (
    <Shell
      eyebrow="English + Spanish"
      icon={<Languages size={16} />}
      title="Bilingual AI receptionist for English and Spanish callers"
      intro="In Texas, Florida, California and far beyond, a caller who prefers Spanish and reaches an English-only front desk often simply hangs up — and books with the next name on the list. Your AI receptionist and chat agent can meet that caller in their own language, from the first hello to the confirmation."
    >
      <Section title="How the bilingual flow works">
        <Cards
          items={[
            {
              title: "Language matched from the first message",
              body: "The agent detects whether the caller or visitor is speaking English or Spanish and continues in that language — greeting, questions, booking and confirmation, without asking them to switch.",
            },
            {
              title: "Confirmation in the caller's language",
              body: "Appointment and table confirmations, reminders and follow-up messages are sent in the language the customer used, so nothing is lost between booking and arrival.",
            },
            {
              title: "Your team reads it in English",
              body: "Booking summaries, enquiry notes and urgent flags arrive for your team in English, whichever language the customer used — one clear record, no translation step for your staff.",
            },
            {
              title: "Human handoff stays human",
              body: "Sensitive, urgent or unusual conversations are flagged and handed to your team with the full summary. The agent discloses it is an AI assistant; it never pretends to be a person.",
            },
          ]}
        />
      </Section>

      <Section title="Honest limits, stated plainly">
        <p className="text-muted-foreground mt-4 leading-relaxed">
          This is AI language support, not a native-speaker hire, and we will not sell it as one.
          Spanish voice is configured on your own greeting, services and booking scripts and{" "}
          <strong className="text-foreground">tested with you before go-live</strong> — you hear
          the exact voice your callers will hear, in both languages, and approve it first. Chat
          in English and Spanish is available from day one; if a conversation needs a human, it
          is handed over rather than guessed at.
        </p>
        <p className="text-muted-foreground mt-4 leading-relaxed flex items-start gap-2">
          <MessageCircle size={18} className="text-secondary shrink-0 mt-1" />
          <span>
            Pricing is the same published pricing — AI receptionist from $497 setup + $199/month,
            chatbot and WhatsApp agent $750 setup + $99/month, on the{" "}
            <Link to="/pricing" target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">pricing page</Link>.
            Try the{" "}
            <Link to="/demo" target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">sample demo</Link>{" "}
            first, then hear your own bilingual version on a private consultation.
          </span>
        </p>
      </Section>
    </Shell>
  );
}

/* ------------------------------ /case-studies ------------------------------ */

const CASES = [
  {
    name: "Azeem Inspiration Institute",
    kind: "Smart school system + institute website",
    href: "https://www.azeeminspirationinstitute.com/",
    linkLabel: "azeeminspirationinstitute.com",
    body: "A live school management system running the institute's daily work: admissions, attendance, fees, and a parent dashboard parents open with school, guardian mobile, roll number and password — no app to install. Owner and principal views are kept separate, so leadership sees counts and dates while the principal runs one school in detail.",
    points: [
      "Live pilot in Lahore, used for the institute's real admissions, attendance and fees",
      "Parent access shows each family only their own child",
      "Institute website built and maintained alongside the system",
    ],
  },
  {
    name: "EverShine",
    kind: "E-commerce store — evershines.shop",
    href: "https://www.evershines.shop",
    linkLabel: "evershines.shop",
    body: "A complete online store for a growing hygiene brand: product pages, offers and bundles, cart and cash-on-delivery checkout, automatic order confirmation emails, and a customer chat assistant — with ongoing updates and technical support as the brand grows.",
    points: [
      "Store live with products, offers and bundles, direct online ordering",
      "Cash-on-delivery checkout with automatic confirmation emails",
      "Customer chat assistant and continuing store management",
    ],
  },
  {
    name: "360 ArkiDesign",
    kind: "Video work by Xavan Solutions",
    body: "Portfolio video work for an architecture and interior practice, led by Ar. Raza Usman. This engagement is video only — their website was not built by our team, so we claim the film work and nothing beyond it.",
    points: [
      "Portfolio film delivered for the practice's own channels",
      "Video engagement only — no website claim, stated plainly",
    ],
  },
];

export function CaseStudiesPage() {
  usePageMeta(
    "Case Studies — Real Work, Labelled Honestly | Xavan Solutions",
    "Real Xavan Solutions work with honest labels: a live smart school system, the EverShine e-commerce store, and portfolio video work for 360 ArkiDesign. No invented numbers.",
    "/case-studies"
  );
  return (
    <Shell
      eyebrow="Proof, labelled honestly"
      icon={<Sparkles size={16} />}
      title="Case studies: real work, no invented numbers"
      intro="Every engagement below is real and named with permission. Where a number is not measured or client-reported, we do not print one — the work itself, live and inspectable, is the proof. Sample demos elsewhere on this site are labelled SAMPLE and are never presented as clients."
    >
      {CASES.map((c) => {
        const quote = TESTIMONIALS.find((t) => c.name.startsWith(t.name) || t.business === c.name || c.name.includes(t.business));
        return (
          <section key={c.name} className="glass-card rounded-2xl p-6 sm:p-8 mt-8">
            <p className="text-secondary font-heading font-semibold text-sm flex items-center gap-2">
              <CalendarCheck size={16} /> {c.kind}
            </p>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl mt-2">{c.name}</h2>
            <p className="text-muted-foreground mt-4 leading-relaxed">{c.body}</p>
            <ul className="mt-4 space-y-2">
              {c.points.map((p) => (
                <li key={p} className="text-muted-foreground leading-relaxed flex gap-2">
                  <span className="text-secondary">—</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            {quote && (
              <blockquote className="mt-6 border-l-2 border-secondary pl-4">
                <p className="leading-relaxed">“{quote.quote}”</p>
                <p className="text-muted-foreground text-sm mt-2">
                  {quote.name}, {quote.business}
                  {quote.note ? ` — ${quote.note}` : ""}
                </p>
              </blockquote>
            )}
            {c.href && (
              <p className="mt-5">
                <a href={c.href} target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline font-heading font-semibold text-sm">
                  Visit {c.linkLabel} <ArrowRight size={14} className="inline" />
                </a>
              </p>
            )}
          </section>
        );
      })}
      <Section title="Your business could be next — with a demo first">
        <p className="text-muted-foreground mt-4 leading-relaxed">
          Start with the{" "}
          <Link to="/demo" target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">sample demo</Link>,
          check the{" "}
          <Link to="/integrations" target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">integrations</Link>{" "}
          against your own stack, and see{" "}
          <Link to="/pricing" target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">published pricing</Link>{" "}
          before any call. You can also find Xavan Solutions listed on{" "}
          <a href="https://clutch.co/profile/xavan-solutions" target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">Clutch</a>.
          Then our team builds the demo on your own services and booking rules.
        </p>
      </Section>
    </Shell>
  );
}
