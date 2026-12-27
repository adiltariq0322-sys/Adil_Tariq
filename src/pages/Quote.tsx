import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgePercent,
  TrendingUp,
  Check,
  Globe,
  MessageCircle,
  MessageSquare,
  PhoneCall,
  Search,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import Navbar from "@/components/portfolio/Navbar";
import Footer from "@/components/portfolio/Footer";
import BantForm, { type BantNeedId } from "@/components/portfolio/BantForm";
import ParticleField from "@/components/portfolio/ParticleField";
import { QUOTE_SERVICES, WHATSAPP_NUMBER } from "@/data/quote";

const SERVICE_ICONS: Record<string, typeof Globe> = {
  website: Globe,
  chatbot: MessageSquare,
  voice: PhoneCall,
  automation: Workflow,
  seo: Search,
};

const formatPrice = (setupFrom: number, monthlyFrom: number) => {
  if (setupFrom > 0 && monthlyFrom > 0)
    return `$${setupFrom.toLocaleString()} setup + $${monthlyFrom.toLocaleString()}/mo`;
  if (setupFrom > 0) return `$${setupFrom.toLocaleString()} one-time`;
  return `$${monthlyFrom.toLocaleString()}/mo`;
};

const Quote = () => {
  const [searchParams] = useSearchParams();
  const requested = QUOTE_SERVICES.find((s) => s.id === searchParams.get("service"));
  const [serviceId, setServiceId] = useState(requested?.id ?? "website");
  const [tierId, setTierId] = useState(requested?.tiers[0].id ?? "basic");

  useEffect(() => {
    document.title = "Get Instant Pricing — Websites, AI Agents & Automation | Xavan Solutions";
    const setMeta = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    setMeta(
      "description",
      "Pick a service and see a starting price right away — business websites, AI chatbots, AI voice receptionists, automation and SEO. Final price confirmed on a free 15-minute call."
    );
    // BeyondSEO 2026-12-04: /quote never updated its OG/Twitter tags, so
    // shares of the pricing page showed the homepage title/description.
    const setOg = (property: string, content: string) => {
      let el = document.querySelector(`meta[property="${property}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("property", property);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    setOg("og:title", "Get Instant Pricing | Xavan Solutions");
    setOg(
      "og:description",
      "Pick a service and see a starting price right away — websites, AI chatbots, AI voice receptionists, automation and SEO."
    );
    setOg("og:url", "https://xavansolutions.com/quote");
    setMeta("twitter:title", "Get Instant Pricing | Xavan Solutions");
    setMeta(
      "twitter:description",
      "Pick a service and see a starting price right away — websites, AI chatbots, AI voice receptionists, automation and SEO."
    );
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", "https://xavansolutions.com/quote");
    else {
      const link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      link.setAttribute("href", "https://xavansolutions.com/quote");
      document.head.appendChild(link);
    }
  }, []);

  const service = useMemo(
    () => QUOTE_SERVICES.find((s) => s.id === serviceId) ?? QUOTE_SERVICES[0],
    [serviceId]
  );
  const tier = useMemo(
    () => service.tiers.find((t) => t.id === tierId) ?? service.tiers[0],
    [service, tierId]
  );

  const pickService = (id: string) => {
    const next = QUOTE_SERVICES.find((s) => s.id === id) ?? QUOTE_SERVICES[0];
    setServiceId(next.id);
    setTierId(next.tiers[0].id);
  };

  const whatsappText = encodeURIComponent(
    `Hi Adil, I got instant pricing on your site: ${service.name} — ${tier.name}, starting from ${formatPrice(tier.setupFrom, tier.monthlyFrom)}. Can we talk?`
  );

  // BANT "Need" for the qualifying form: the quote calculator's chatbot
  // and voice services are both AI agents; mobile app has no price tier
  // yet, so it is offered as a Need option only (no price shown for it).
  const bantNeed: BantNeedId =
    service.id === "website"
      ? "website"
      : service.id === "automation"
        ? "automation"
        : service.id === "seo"
          ? "seo"
          : "ai-agent";

  return (
    <div className="min-h-screen bg-background text-foreground font-body overflow-x-hidden">
      <ParticleField />
      <Navbar />

      <main className="relative z-10 pt-28 sm:pt-32 pb-20 px-4 md:px-8">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-10 sm:mb-14"
          >
            <p className="flex items-center justify-center gap-2 text-xs sm:text-sm text-secondary mb-3">
              <TrendingUp className="h-4 w-4" aria-hidden="true" /> Get instant pricing
            </p>
            <h1 className="font-heading font-bold text-3xl sm:text-5xl leading-tight">
              What will it <span className="text-secondary">cost?</span>
            </h1>
            <p className="mt-4 text-muted-foreground text-sm sm:text-base max-w-2xl mx-auto">
              Pick a service, pick what you need: see a starting price right
              away. No made-up numbers: every price is a researched market
              starting point, and the final price is confirmed on a free
              15-minute call, never fixed by email.
            </p>
            <p className="mt-3 text-sm">
              <Link to="/pricing" className="font-heading font-semibold text-secondary hover:underline underline-offset-4">
                See all prices
              </Link>
            </p>
          </motion.div>

          {/* Step 1 — service */}
          <section aria-label="Choose a service" className="mb-8">
            <h2 className="font-heading font-semibold text-lg sm:text-xl mb-4">
              <span className="text-secondary mr-2">1.</span> Choose a service
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {QUOTE_SERVICES.map((s) => {
                const Icon = SERVICE_ICONS[s.id] ?? Globe;
                const active = s.id === service.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => pickService(s.id)}
                    aria-pressed={active}
                    className={`text-left rounded-lg border p-4 transition-colors duration-200 active:translate-y-px min-h-[44px] ${
                      active
                        ? "border-secondary bg-secondary/10 shadow-elegant"
                        : "border-border bg-card hover:border-secondary/50"
                    }`}
                  >
                    <Icon className={`h-5 w-5 mb-2 ${active ? "text-secondary" : "text-muted-foreground"}`} aria-hidden="true" />
                    <span className="block font-heading font-semibold text-sm leading-snug">{s.name}</span>
                    <span className="block text-xs text-muted-foreground mt-1 leading-snug">{s.tagline}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 2 — tier */}
          <section aria-label="Choose what you need" className="mb-8">
            <h2 className="font-heading font-semibold text-lg sm:text-xl mb-4">
              <span className="text-secondary mr-2">2.</span> Choose what you need
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {service.tiers.map((t) => {
                const active = t.id === tier.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTierId(t.id)}
                    aria-pressed={active}
                    className={`text-left rounded-lg border p-5 transition-colors duration-200 active:translate-y-px min-h-[44px] ${
                      active
                        ? "border-secondary bg-secondary/10 shadow-elegant"
                        : "border-border bg-card hover:border-secondary/50"
                    }`}
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span className="font-heading font-semibold text-sm sm:text-base leading-snug">{t.name}</span>
                      <span className="font-heading font-bold text-secondary text-sm sm:text-base whitespace-nowrap">
                        from {formatPrice(t.setupFrom, t.monthlyFrom)}
                      </span>
                    </span>
                    <span className="block text-xs sm:text-sm text-muted-foreground mt-2 leading-relaxed">{t.blurb}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 3 — estimate */}
          <motion.section
            key={`${service.id}-${tier.id}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            aria-label="Your estimate"
            className="rounded-lg border border-secondary/40 bg-card p-6 sm:p-8 mb-8"
          >
            <h2 className="font-heading font-semibold text-lg sm:text-xl mb-1">
              <span className="text-secondary mr-2">3.</span> Your estimate
            </h2>
            <p className="text-sm text-muted-foreground">
              {service.name}, {tier.name}
            </p>
            {/* Furrow (Hallmark theme, dealt 3/3 modern-minimal): the price is
                the offer — set in mono tabular figures under a 2px ink rule. */}
            <p className="font-heading font-bold text-3xl sm:text-5xl mt-6 pt-4 border-t-2 border-foreground">
              from{" "}
              <span className="text-secondary font-mono tabular-nums">
                {formatPrice(tier.setupFrom, tier.monthlyFrom)}
              </span>
            </p>
            <p className="text-xs sm:text-sm text-muted-foreground mt-2">
              Typical market range: {tier.range}
            </p>

            <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2 mt-6">
              {tier.includes.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 mt-0.5 shrink-0 text-secondary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-2 mt-6 pt-5 border-t border-border text-xs sm:text-sm text-muted-foreground">
              <p className="flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 mt-0.5 shrink-0 text-secondary" aria-hidden="true" />
                Price lock: if the scope stays the same, the price stays the same.
              </p>
              <p className="flex items-start gap-2">
                <BadgePercent className="h-4 w-4 mt-0.5 shrink-0 text-secondary" aria-hidden="true" />
                10% off for paying in full upfront. Taking website + chatbot +
                automation together? 10% off the bundle. Mention it on the call.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-7">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-12 rounded-sm bg-secondary px-6 font-heading font-semibold text-secondary-foreground hover:opacity-90 transition-opacity"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Discuss on WhatsApp
              </a>
              <a
                href="#bant-form"
                className="inline-flex items-center justify-center gap-2 min-h-12 rounded-sm border border-secondary/45 px-6 font-heading font-semibold hover:bg-secondary/10 hover:text-secondary transition-colors"
              >
                Book a free 15-min call
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            {(service.id === "voice" || service.id === "chatbot") && (
              <p className="text-sm mt-5">
                Prefer proof before price?{" "}
                <Link to="/demo" target="_blank" rel="noopener noreferrer" className="font-heading font-semibold text-secondary underline underline-offset-4 hover:opacity-80">
                  Try the sample demo first
                </Link>
                .
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-4">
              Starting price only. The final price is confirmed live on the
              call, after we understand your business. You get the price in writing after the call — no obligation.
            </p>
          </motion.section>

          {/* Step 4 — BANT qualifying form (one-page funnel, step 2).
              Submits through the same /api/contact path as the contact form;
              the thank-you state carries the Calendly booking step. */}
          <section id="bant-form" aria-label="Get your plan" className="scroll-mt-28 mb-8">
            <h2 className="font-heading font-semibold text-lg sm:text-xl mb-2">
              <span className="text-secondary mr-2">4.</span> Get your plan + book your call
            </h2>
            <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
              Four quick questions, so the call is about your business, not a
              sales pitch. Your answers go straight to Adil instantly, with an automatic confirmation back to you.
            </p>
            <BantForm
              serviceName={service.name}
              tierName={tier.name}
              estimate={`from ${formatPrice(tier.setupFrom, tier.monthlyFrom)}`}
              defaultNeed={bantNeed}
            />
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Quote;
