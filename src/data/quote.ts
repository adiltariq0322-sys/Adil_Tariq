// Instant-quote pricing — researched starting prices (2026-11-29).
// Sources: published 2025-2026 agency/freelancer pricing guides and surveys
// (Cindaro, Pressless, Rushilo, MarkStudios, Ahrefs survey of 439 providers,
// Intuz/Stacktie, LeadsGrower, BrightLocal). Full table + sources:
// ~/workspace/hormozi/innovex-quote-prices-2026-11-29.md
// All prices are USD "from" prices. The final price is confirmed live on a
// free 15-minute call, confirmed in writing after the call.
// NOTE: the AI voice receptionist numbers are judgement calls benchmarked
// against published custom-build floors — no source prices a small custom
// voice build directly. Adil to confirm or change them.

export interface QuoteTier {
  id: string;
  name: string;
  blurb: string;
  setupFrom: number; // USD one-time; 0 when there is no setup fee
  monthlyFrom: number; // USD per month; 0 when there is no retainer
  range: string; // typical market range, shown as the honest band
  includes: string[];
}

export interface QuoteService {
  id: string;
  name: string;
  tagline: string;
  tiers: QuoteTier[];
}

export const QUOTE_SERVICES: QuoteService[] = [
  {
    id: "website",
    name: "Business Website",
    tagline: "A site that brings you customers, not just a brochure.",
    tiers: [
      {
        id: "basic",
        name: "Basic — 5-page site",
        blurb: "Home, about, services, gallery, contact. Clean, fast, mobile-first.",
        setupFrom: 1200,
        monthlyFrom: 0,
        range: "$500–$3,000 (freelancer); agency $4,000–$8,000",
        includes: ["5 pages", "Mobile-first design", "Contact form + WhatsApp button", "Basic on-page SEO"],
      },
      {
        id: "standard",
        name: "Standard — 10–15 pages",
        blurb: "A fuller site with a blog and room to grow.",
        setupFrom: 2500,
        monthlyFrom: 0,
        range: "$1,500–$5,000 (freelancer); agency $8,000–$15,000",
        includes: ["10–15 pages", "Blog set up", "Contact + quote forms", "On-page SEO", "Analytics set up"],
      },
      {
        id: "premium",
        name: "Premium — custom site or store",
        blurb: "A distinctive site with motion, video and a cinematic feel.",
        setupFrom: 4500,
        monthlyFrom: 0,
        range: "$5,000–$15,000+",
        includes: ["Custom design, no template", "Motion + video sections", "Advanced on-page SEO", "Speed optimisation"],
      },
      {
        id: "ecommerce",
        name: "E-commerce storefront",
        blurb: "Sell online with products, cart and payments.",
        setupFrom: 4000,
        monthlyFrom: 0,
        range: "$4,000–$15,000+ (agency $15,000–$40,000+)",
        includes: ["Product catalogue", "Cart + checkout", "Payment set up", "Order notifications"],
      },
    ],
  },
  {
    id: "chatbot",
    name: "AI Chatbot",
    tagline: "Answers customers instantly, day and night.",
    tiers: [
      {
        id: "faq",
        name: "Website FAQ bot",
        blurb: "Answers common questions from your own website content.",
        setupFrom: 750,
        monthlyFrom: 99,
        range: "SaaS plans $20–$150/mo; done-for-you setup extra",
        includes: ["Trained on your website", "Answers FAQs instantly", "Hands off to you when stuck"],
      },
      {
        id: "lead-booking",
        name: "Lead + booking bot",
        blurb: "Qualifies visitors and books them in while you work.",
        setupFrom: 1500,
        monthlyFrom: 400,
        range: "Setup $1,500–$4,000; $400–$900/mo",
        includes: ["Lead capture + qualification", "Calendar booking", "CRM updates", "Instant follow-up messages"],
      },
      {
        id: "whatsapp",
        name: "WhatsApp chatbot",
        blurb: "Your WhatsApp replies itself — orders, questions, bookings.",
        setupFrom: 1500,
        monthlyFrom: 400,
        range: "Setup $1,500–$4,000; $400–$900/mo",
        includes: ["WhatsApp auto-replies", "Order + booking handling", "Human hand-off anytime"],
      },
      {
        id: "support-agent",
        name: "Integrated support agent",
        blurb: "One agent across web + WhatsApp, handling orders and tickets.",
        setupFrom: 4000,
        monthlyFrom: 900,
        range: "Setup $4,000–$10,000; $900–$2,000/mo",
        includes: ["Web + WhatsApp in one", "Order + ticket handling", "Knowledge-base answers", "Escalation to your team"],
      },
    ],
  },
  {
    id: "voice",
    name: "AI Voice Receptionist",
    tagline: "Never miss a call again — an AI that answers like your team.",
    tiers: [
      {
        id: "voice-starter",
        name: "Starter",
        blurb: "Answers calls and takes messages, minutes capped.",
        setupFrom: 497,
        monthlyFrom: 199,
        range: "AI-only plans $25–$300/mo; managed answering $175–$900/mo",
        includes: ["Answers every call", "Takes messages + forwards them", "Works after hours", "Minutes capped"],
      },
      {
        id: "voice-standard",
        name: "Standard",
        blurb: "Everything in Starter, plus calendar booking.",
        setupFrom: 997,
        monthlyFrom: 349,
        range: "AI-only plans $25–$300/mo; managed answering $175–$900/mo",
        includes: ["Answers every call", "Books appointments into your calendar", "Takes messages + forwards them", "Works after hours"],
      },
      {
        id: "voice-pro",
        name: "Pro",
        blurb: "Multi-location answering with CRM updates.",
        setupFrom: 1500,
        monthlyFrom: 549,
        range: "Managed answering $175–$900/mo; $1,500+/mo fully managed",
        includes: ["Multi-location answering", "Calendar booking", "CRM updates", "Works after hours"],
      },
    ],
  },
  {
    id: "automation",
    name: "Business Automation",
    tagline: "The repetitive work runs itself — bookings, follow-ups, CRM.",
    tiers: [
      {
        id: "single",
        name: "Single workflow",
        blurb: "One job automated end to end — e.g. new lead → CRM + instant reply.",
        setupFrom: 300,
        monthlyFrom: 99,
        range: "Setup $299–$3,000; care $99–$1,000/mo",
        includes: ["One automated workflow", "Connected to your tools", "Monthly care + monitoring"],
      },
      {
        id: "pack-3",
        name: "3-workflow pack",
        blurb: "Three connected workflows for the jobs you repeat most.",
        setupFrom: 900,
        monthlyFrom: 99,
        range: "Setup $900–$1,500",
        includes: ["Three automated workflows", "Connected to your tools", "Monthly care + monitoring"],
      },
      {
        id: "full",
        name: "Full package",
        blurb: "3–10 workflows plus CRM and bookings, run as one system.",
        setupFrom: 2000,
        monthlyFrom: 200,
        range: "Setup $2,000–$8,000; maintenance $200–$1,500/mo",
        includes: ["3–10 workflows", "CRM + bookings connected", "Lead follow-up automation", "Monthly care + monitoring"],
      },
    ],
  },
  {
    id: "seo",
    name: "SEO",
    tagline: "Show up when nearby customers search for what you do.",
    tiers: [
      {
        id: "local-seo",
        name: "Local SEO Starter",
        blurb: "Monthly work to rank your business for local searches.",
        setupFrom: 0,
        monthlyFrom: 497,
        range: "$500–$2,000/mo typical for a single location",
        includes: ["Google Business Profile", "Local keywords + pages", "Reviews + citations", "Monthly report"],
      },
    ],
  },
];

export const WHATSAPP_NUMBER = "923706710778";
