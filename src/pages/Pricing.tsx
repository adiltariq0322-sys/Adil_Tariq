import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, ExternalLink, Quote } from "lucide-react";
import { TESTIMONIALS } from "@/data/testimonials";
import Navbar from "@/components/portfolio/Navbar";
import Footer from "@/components/portfolio/Footer";
import ParticleField from "@/components/portfolio/ParticleField";

// Published pricing (approved 2026-12-18). Same numbers as the prerender
// snapshot in scripts/prerender.mjs and src/data/quote.ts — change all three.
export const PRICING_GROUPS = [
  {
    name: "AI Receptionist",
    note: "Answers your calls day and night. Done for you — built, tested and monitored.",
    tiers: [
      { name: "Starter", price: "$497 setup + $199/month", includes: ["Answers calls", "Takes messages and forwards them", "Minutes capped", "Works after hours"] },
      { name: "Standard", price: "$997 setup + $349/month", includes: ["Everything in Starter", "Calendar booking", "Appointment reminders"] },
      { name: "Pro", price: "$1,500 setup + $549/month", includes: ["Multi-location answering", "Calendar booking", "CRM updates"] },
    ],
  },
  {
    name: "Business Website",
    note: "A site that brings you customers, not just a brochure.",
    tiers: [
      { name: "5 pages", price: "$1,200", includes: ["Home, about, services, gallery, contact", "Mobile-first design", "Contact form + WhatsApp button", "Basic on-page SEO"] },
      { name: "10 pages + booking", price: "$2,500", includes: ["10 pages with booking", "Blog set up", "Contact + quote forms", "Analytics set up"] },
      { name: "Custom or store", price: "$4,500", includes: ["Custom design or online store", "Cart + checkout for stores", "Motion and video sections"] },
    ],
  },
  {
    name: "Chatbot / WhatsApp Agent",
    note: "Answers customers instantly on your website and WhatsApp.",
    tiers: [
      { name: "Chatbot / WhatsApp agent", price: "$750 setup + $99/month", includes: ["Trained on your business", "Answers questions day and night", "Hands off to you when needed"] },
    ],
  },
  {
    name: "Missed-Call Text-Back",
    note: "Every missed call gets an instant text, so the customer talks to you instead of a competitor.",
    tiers: [
      { name: "Missed-call text-back", price: "$99–$149/month", includes: ["Instant text back on missed calls", "Works after hours", "Set up for you"] },
    ],
  },
  {
    name: "Local SEO",
    note: "Show up when nearby customers search for what you do.",
    tiers: [
      { name: "Starter", price: "$497/month", includes: ["Google Business Profile", "Local pages", "Review flow", "Monthly report"] },
      { name: "Growth", price: "$897/month", includes: ["Everything in Starter", "More local pages", "Steady content and citations"] },
    ],
  },
  {
    name: "AI Visibility (AI SEO)",
    note: "Get your business cited in ChatGPT, Perplexity and Google AI answers.",
    tiers: [
      { name: "Add-on", price: "$297/month", includes: ["AI-readable service and pricing pages", "Consistent business facts", "Monthly AI-answer checks"] },
      { name: "Audit", price: "$350 one-time", includes: ["What AI answers say about you today", "Fix list in plain English"] },
    ],
  },
];

const Pricing = () => {
  useEffect(() => {
    document.title = "Pricing — AI Receptionist, Websites, SEO | Xavan Solutions";
    const setMeta = (selector: string, attr: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, content);
    };
    setMeta('meta[name="description"]', "content", "Published pricing: AI receptionist from $497 setup + $199/month, websites from $1,200, local SEO from $497/month. No hidden numbers.");
    setMeta('link[rel="canonical"]', "href", "https://xavansolutions.com/pricing");
    setMeta('meta[property="og:title"]', "content", "Pricing — AI Receptionist, Websites, SEO | Xavan Solutions");
    setMeta('meta[property="og:url"]', "content", "https://xavansolutions.com/pricing");
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground font-body overflow-x-hidden">
      <ParticleField />
      <Navbar />
      <main className="relative z-10 max-w-4xl mx-auto px-4 md:px-8 pt-28 sm:pt-32 pb-20">
        <h1 className="font-heading font-bold text-4xl sm:text-5xl leading-tight">Pricing, published plainly</h1>
        <p className="text-muted-foreground mt-5 leading-relaxed text-base sm:text-lg">
          Real starting prices, in writing. Your final price is confirmed on a free 15-minute call
          and sent to you in writing afterwards — no obligation. Email{" "}
          <a href="mailto:adil@xavansolutions.com" className="text-secondary hover:underline">adil@xavansolutions.com</a>.
        </p>
        {PRICING_GROUPS.map((group) => (
          <section key={group.name} className="mt-14">
            <h2 className="font-heading font-bold text-2xl sm:text-3xl">{group.name}</h2>
            <p className="text-muted-foreground mt-2">{group.note}</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
              {group.tiers.map((tier) => (
                <div key={tier.name} className="glass-card rounded-2xl p-5">
                  <h3 className="font-heading font-semibold text-lg">{tier.name}</h3>
                  <p className="font-heading font-bold text-xl mt-2">{tier.price}</p>
                  <ul className="mt-4 space-y-2">
                    {tier.includes.map((item) => (
                      <li key={item} className="flex gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 size={16} className="text-secondary shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
        <section className="mt-14" aria-label="Client testimonials">
          <h2 className="font-heading font-bold text-2xl sm:text-3xl">In our clients&rsquo; words</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {TESTIMONIALS.map((t) => (
              <figure key={t.business} className="glass-card rounded-2xl p-5 flex flex-col">
                <Quote className="w-5 h-5 text-secondary/40 mb-3" />
                <blockquote className="text-sm text-foreground/90 leading-relaxed flex-1">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-4">
                  <p className="font-heading font-semibold text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground mb-1.5">{t.business}</p>
                  {t.href ? (
                    <a
                      href={t.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${t.business} website (opens in a new tab)`}
                      className="inline-flex items-center gap-1.5 text-xs font-body text-secondary hover:underline underline-offset-4"
                    >
                      {t.linkLabel} <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    t.note && <p className="text-xs font-body text-secondary">{t.note}</p>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
        <section className="glass-card rounded-2xl p-6 sm:p-8 mt-14">
          <h2 className="font-heading font-bold text-2xl">Not sure which fits?</h2>
          <p className="text-muted-foreground mt-3 leading-relaxed">
            Book a free 15-minute call. We look at your calls, bookings or search visibility first,
            then confirm the exact price in writing.
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link to="/quote" target="_blank" rel="noopener noreferrer" className="btn-neon inline-flex items-center gap-2 text-sm font-heading font-semibold">
              Get instant pricing <ArrowRight size={16} />
            </Link>
            <Link to="/ai-receptionist-vs-answering-service" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-heading font-semibold border border-border rounded-full px-5 py-2.5 hover:border-secondary transition-colors">
              AI receptionist vs answering service
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Pricing;
