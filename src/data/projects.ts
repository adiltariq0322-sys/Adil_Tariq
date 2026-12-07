import {
  Banknote,
  Workflow,
  HeartPulse,
  Microscope,
  Wine,
  Bot,
  GraduationCap,
  Stethoscope,
  Sparkles,
  ShoppingBag,
  Building2,
  Globe,
  type LucideIcon,
} from "lucide-react";

import supportAgentImg from "@/assets/project-support-agent.jpg";
import supportAgentVideo from "@/assets/customer-support-agent-demo.webm";
import collegeAssistantImg from "@/assets/project-college-assistant.jpg";
import skinSpecialistImg from "@/assets/skin-specialist-hero.jpg";
import adilgptImg from "@/assets/adilgpt-hero.jpg";
import noirPantryImg from "@/assets/project-noir-pantry.jpg";
import realEstateImg from "@/assets/project-real-estate.jpg";
import realEstateVideo from "@/assets/real-estate-agent-demo.webm";

import bankImg from "@/assets/project-bank.jpg";
import workflowImg from "@/assets/project-workflow.jpg";
import heartImg from "@/assets/project-heart.jpg";
import cancerImg from "@/assets/project-cancer.jpg";
import wineImg from "@/assets/project-wine.jpg";
import azeemInstituteImg from "@/assets/azeem-institute-website.webp";
import niceBroastImg from "@/assets/nice-broast-website.webp";
import aurelleRestaurantImg from "@/assets/aurelle-restaurant-website.webp";
import marbrookEstatesImg from "@/assets/marbrook-estates-website.webp";

/**
 * Project categories — single source of truth used by both the data
 * and the filter UI. Add new categories here and they automatically
 * appear in the filter bar.
 */
export const PROJECT_CATEGORIES = [
  "All Projects",
  "Web Development",
  "Machine Learning",
  "Generative AI",
  "Multimodal AI",
  "Computer Vision",
  "NLP",
  "Data Science",
  "Python Projects",
] as const;

export type ProjectCategory = Exclude<(typeof PROJECT_CATEGORIES)[number], "All Projects">;

export type ProjectAccent = "emerald" | "gold" | "teal";

export type Project = {
  /** Stable slug — used as React key & for deep-linking later */
  id: string;
  title: string;
  /** Primary category (drives filter). A project can also list secondary categories. */
  category: ProjectCategory;
  secondaryCategories?: ProjectCategory[];
  tagline: string;
  /** 1–2 line summary for the card */
  shortDescription: string;
  /** Long-form description shown in the details modal */
  overview: string;
  problemStatement?: string;
  dataset?: string;
  modelArchitecture?: string;
  features: string[];
  tech: string[];
  /** Headline metric / outcome shown on the card */
  result?: string;
  /** Detailed metrics shown in the modal (key/value pairs) */
  metrics?: { label: string; value: string }[];
  /** Optional keyword tags to power search beyond title/tech */
  keywords?: string[];
  icon: LucideIcon;
  image?: string;
  imageAlt?: string;
  /** Additional screenshots shown in the details modal */
  screenshots?: { src: string; alt: string }[];
  badge: string;
  accent: ProjectAccent;
  gradient: string;
  github?: string;
  liveDemo?: string;
  /** Visible label for the liveDemo link (defaults to "Live Demo") */
  liveDemoLabel?: string;
  /** Optional inline demo video URL (webm/mp4) shown in the details modal */
  demoVideo?: string;
  /** Show in the Featured strip at the top */
  featured?: boolean;
  /** Used for default ordering (higher first) */
  priority?: number;
};

/**
 * ====== PROJECT REGISTRY ======
 * Add new projects by appending to this array. The grid, filter bar,
 * search, and details modal will pick them up automatically.
 */
// Redeploy trigger 2026-11-25 — forces Vercel to rebuild so the AI Drone Video project goes live.
export const projects: Project[] = [
  {
    id: "smart-school-management-system",
    title: "Smart School Management System — QR Attendance, Fees, Results & Parent Dashboard",
    category: "Web Development",
    secondaryCategories: ["Generative AI"],
    tagline: "School SaaS · QR Gate Attendance · Parent Dashboard, No App Install",
    shortDescription:
      "A complete school management system for small and mid-size schools: QR-card gate attendance with check-in time, fees with WhatsApp slips, online results and admissions — plus a parent dashboard with daily diary, leave applications, complaints and exam date sheets, in English and Urdu. Parents install no app.",
    overview:
      "Built for schools still running on paper registers. On admission each student gets a printable QR card; at the gate, one scan marks attendance with the check-in time and the principal sees arrivals live on the dashboard. Fees generate monthly bills automatically, payments produce a printable slip that also goes to the guardian on WhatsApp, and defaulters are one click away with a ready reminder. Parents check results online with roll number and date of birth, and their own dashboard shows attendance percentage, pending fee, latest grade, today's homework diary and upcoming events — one link, no app to install. Leave applications, private complaints, events and exam date sheets are built in. New admissions arrive through an online form and become student records on approval, and the whole system runs on a phone like an app — no install. Role-based logins for principal, clerk, teacher and parent, full English + Urdu, and a subscription system with expiry warnings and automatic lock. Live pilot at Azeem Inspiration Institute, Lahore, with a public demo anyone can open.",
    problemStatement:
      "Small schools lose hours every day to paper attendance registers, fee chasing and result-day queues — and the principal never knows today's real numbers until someone counts by hand.",
    features: [
      "QR student card — gate scan marks attendance with time, no manual entry",
      "Fees: auto monthly bills, printable + WhatsApp slips, defaulters list with reminders",
      "Online results — parents check with roll number + date of birth",
      "Online admissions — approval creates the student record and card",
      "Parent dashboard — attendance %, pending fee, grade and diary on one screen, no app install",
      "Daily diary/homework, leave applications (approved leave marks attendance itself)",
      "Private complaints & suggestions, events and exam date sheets",
      "Timetable, notices and a principal dashboard (students, attendance, fees, admissions)",
      "English + Urdu, mobile-first PWA — runs like an app, nothing to install",
      "Role logins: principal, clerk, teacher, parent",
    ],
    tech: ["Next.js", "React", "PostgreSQL (Neon)", "Drizzle", "Tailwind CSS", "Vercel"],
    result: "Live system with public demo — pilot running at Azeem Inspiration Institute, Lahore",
    metrics: [
      { label: "Languages", value: "EN + UR" },
      { label: "Demo", value: "Public" },
      { label: "Pricing", value: "From Rs 5,000/mo" },
    ],
    keywords: ["school management system", "qr attendance", "school software pakistan", "fee management", "online results", "school admissions", "saas", "education"],
    icon: GraduationCap,
    badge: "Web Development · Education SaaS",
    accent: "emerald",
    gradient: "from-neon-emerald/25 via-neon-teal/15 to-transparent",
    liveDemo: "https://azeem-school-system.vercel.app/s/demo",
    liveDemoLabel: "Open Live Demo",
    featured: true,
    priority: 124,
  },
  {
    id: "solstice-estates-luxury-homes-los-angeles",
    title: "SOLSTICE ESTATES — Luxury Homes, Los Angeles",
    category: "Web Development",
    secondaryCategories: ["Generative AI"],
    tagline: "Scroll-Cinematic Website · AI Video · Real Estate",
    shortDescription:
      "A scroll-cinematic website for a Los Angeles luxury brokerage. As visitors scroll, the camera flies through four AI-generated scenes — Hollywood Hills, Bel Air, a crafted interior, and the residence at golden hour — a guided tour across four Los Angeles residences.",
    overview:
      "A concept luxury real estate website for a fictional Los Angeles brand. Scrolling flies the camera through four residences — a Hollywood Hills approach, a Bel Air entry, a crafted interior, and a golden-hour residence finale. All four scenes are AI-generated video dives (1080p on desktop, portrait 720p on mobile so the effect matches on every phone), chained into one seamless scroll-driven journey with the lets-scroll engine and crossfade transitions. Dark premium theme in charcoal, ivory, and brass.",
    problemStatement:
      "Still photos cannot convey the experience of arriving at a home. Here, the scroll is the tour — the camera glides from the ridge to the front door and through the rooms as the visitor scrolls.",
    features: [
      "4 AI-generated video dives chained into one scroll journey",
      "Scroll-scrubbed camera flights with crossfade transitions",
      "Portrait mobile video variants — the same effect on every phone",
      "Dark premium theme — charcoal, ivory and brass",
      "Scene navigation with dot rail and per-scene copy",
    ],
    tech: ["lets-scroll", "Google Flow", "AI Video Generation", "Scroll Animation", "Vercel"],
    result: "Live scroll-cinematic website — four scenes, 1080p desktop and portrait mobile video",
    metrics: [
      { label: "Scenes", value: "4" },
      { label: "Video dives", value: "4" },
      { label: "Format", value: "1080p + 720p mobile" },
    ],
    keywords: ["real estate", "luxury homes", "los angeles", "scroll cinematic", "flythrough", "lets-scroll", "ai video", "property website", "solstice estates"],
    icon: Building2,
    image: "https://solstice-estates-mu.vercel.app/assets/hills.webp",
    imageAlt: "SOLSTICE ESTATES — modern hillside villa above Los Angeles at golden hour, winding road and downtown skyline",
    badge: "Web Development · Real Estate",
    accent: "gold",
    gradient: "from-neon-gold/25 via-neon-emerald/15 to-transparent",
    liveDemo: "https://solstice-estates-mu.vercel.app",
    featured: true,
    priority: 123,
  },
  {
    id: "evershine-cleaning-products-store",
    title: "EverShine — Cleaning Products Store",
    category: "Web Development",
    tagline: "Luxury E-Commerce Store · Next.js · WooCommerce",
    shortDescription:
      "A headless e-commerce storefront for EverShine cleaning products — Next.js and WooCommerce, with a rotating product-ring hero, real prices, and COD and WhatsApp checkout.",
    overview:
      "EverShine's online store — a Next.js headless storefront on WooCommerce with 20 cleaning products and 9 bundles at real prices, a rotating product-ring hero, COD and WhatsApp ordering, flat Rs 150 Lahore delivery, a self-RAG AI assistant that answers customer questions from the live catalog, and 'Apna Package Banayein' — a build-your-own bundle with Rs 90 off any 3+ products. Luxury navy-and-gold design, fully responsive.",
    problemStatement:
      "A cleaning-products brand selling only on WhatsApp needed a real storefront — browsable products, real prices, and an easy way to order — without losing the personal WhatsApp touch.",
    features: [
      "20 products + 9 bundles with real prices",
      "Rotating product-ring hero",
      "COD + WhatsApp checkout",
      "10% coupon (EVERSHINE10)",
      "Lahore flat shipping Rs 150",
      "Build-your-own package — any 3+ products, Rs 90 off",
      "Self-RAG AI assistant answering from the live catalog",
    ],
    tech: ["Next.js", "WooCommerce", "React", "Tailwind CSS", "Vercel"],
    result: "Live storefront — all 55 BeyondSEO audit issues fixed live",
    metrics: [
      { label: "Products", value: "20" },
      { label: "Bundles", value: "9" },
      { label: "SEO issues fixed", value: "55" },
    ],
    keywords: ["ecommerce", "cleaning products", "lahore", "woocommerce", "next.js", "headless", "online store", "evershine"],
    icon: ShoppingBag,
    image: "https://www.evershines.shop/images/evershine-hero.jpg",
    imageAlt: "EverShine cleaning products — Phenyl, Toilet Cleaner, Hand Wash, Dish Wash, Glass Cleaner and Body Wash lineup",
    badge: "Web Development · E-Commerce",
    accent: "gold",
    gradient: "from-neon-gold/25 via-neon-teal/15 to-transparent",
    liveDemo: "https://www.evershines.shop",
    featured: true,
    priority: 121,
  },
  {
    id: "ai-with-adil-luxury-villa-flythrough",
    title: "AI with ADIL — Luxury Villa Flythrough",
    category: "Web Development",
    secondaryCategories: ["Generative AI"],
    tagline: "Scroll-Cinematic Villa Tour · AI Video · Single Property",
    shortDescription:
      "A single-villa walkthrough built as the AI with ADIL showpiece for scroll-cinematic property tours. One home, dusk to daylight — a continuous AI-generated flight through the exterior, corridor, atrium and pool, toured entirely by scrolling.",
    overview:
      "A luxury villa website where scrolling flies the camera through the property: a dusk exterior, a warm interior corridor, a double-height atrium with a skylight and indoor pool, and a daylight exterior. All four scenes are AI-generated video dives (Google Flow), chained into one seamless scroll-driven journey with the lets-scroll engine and crossfade transitions, with mobile-optimized video variants included. Brand: AI with ADIL.",
    problemStatement:
      "This is the format demo itself: one villa, one continuous flight, built under the AI with ADIL brand to show a broker what a scroll-driven tour feels like on their own listing.",
    features: [
      "4 AI-generated video dives chained into one scroll journey",
      "Scroll-scrubbed camera flights with crossfade transitions",
      "Scene navigation with dot rail and per-scene copy",
      "Mobile-optimized video variants (720p)",
      "Warm cream + gold luxury theme",
    ],
    tech: ["lets-scroll", "Google Flow", "AI Video Generation", "Scroll Animation", "Vercel"],
    result: "Live scroll-cinematic villa website — all four scenes verified on desktop and mobile",
    metrics: [
      { label: "Scenes", value: "4" },
      { label: "Video dives", value: "4" },
      { label: "Format", value: "720p" },
    ],
    keywords: ["real estate", "villa", "luxury", "scroll cinematic", "flythrough", "lets-scroll", "ai video", "google flow", "property website"],
    icon: Building2,
    image: "https://villa-flythrough.vercel.app/assets/s01-hero-exterior-dusk.webp",
    imageAlt: "AI with ADIL luxury villa flythrough — dusk villa exterior with pool, lawn and palms",
    badge: "Web Development · Real Estate",
    accent: "gold",
    gradient: "from-neon-gold/25 via-neon-emerald/15 to-transparent",
    liveDemo: "https://villa-flythrough.vercel.app",
    featured: true,
    priority: 122,
  },
  {
    id: "ai-drone-video-real-estate",
    title: "AI Drone Video — Real Estate Walkthrough",
    category: "Generative AI",
    tagline: "AI Video · Property Walkthrough · 9:16 Vertical",
    shortDescription:
      "A cinematic AI drone-style walkthrough video made from listing photos — no filming or visit needed. Sample: 601 S Jupiter Rd, Allen, TX (7,262 sq ft).",
    overview:
      "A smooth, continuous AI-generated walkthrough video created from a property's existing listing photos. The camera glides from the street through the front door and into the living spaces, with the address and square footage shown as on-screen text. No filming, no visit, no drone on site — the whole video is made from photos the broker already has. This sample was made for 601 S Jupiter Rd, Allen, TX, a 7,262 sq ft home.",
    problemStatement:
      "Buyers skip listings with only still photos. Brokers need a video tour, but a real drone shoot costs time and money and needs a site visit.",
    features: [
      "Made entirely from the listing's existing photos",
      "Continuous cinematic walkthrough — exterior to interior",
      "On-screen address and square-footage text",
      "Vertical 9:16 format, ready for Instagram, TikTok and Reels",
      "No filming, no visit, no drone on site",
    ],
    tech: ["AI Video Generation", "Higgsfield", "Real Estate Marketing", "Vertical Video"],
    result: "Sample walkthrough video for a 7,262 sq ft home, made from photos only",
    metrics: [
      { label: "Property size", value: "7,262 sq ft" },
      { label: "Format", value: "9:16 vertical" },
      { label: "Filming needed", value: "None" },
    ],
    keywords: ["ai drone video", "real estate video", "property walkthrough", "listing video", "higgsfield", "vertical video", "broker marketing"],
    icon: Sparkles,
    image: "https://drive.google.com/thumbnail?id=1uI8hH_ETDUe7-kUZqvkBzx8BGHuEDSiE&sz=w1000",
    imageAlt: "AI drone-style walkthrough video sample — exterior of 601 S Jupiter Rd, Allen, TX",
    badge: "Generative AI · Real Estate Video",
    accent: "emerald",
    gradient: "from-neon-emerald/25 via-neon-teal/15 to-transparent",
    liveDemo: "https://drive.google.com/file/d/1uI8hH_ETDUe7-kUZqvkBzx8BGHuEDSiE/view?usp=drivesdk",
    featured: true,
    priority: 120,
  },
  {
    id: "nice-fast-food-broast-website",
    title: "NICE Fast Food & Broast",
    category: "Web Development",
    tagline: "Restaurant Website · Menu · WhatsApp Ordering",
    shortDescription:
      "A restaurant website for NICE Fast Food & Broast in Kahna Nau, Lahore — menu discovery, special offers, and direct WhatsApp ordering.",
    overview:
      "A website for NICE Fast Food & Broast, a local restaurant in Kahna Nau, Lahore. It introduces the restaurant, presents popular menu items and special offers, and lets customers find the location or ask about prices and availability directly on WhatsApp.",
    problemStatement:
      "Local diners need a simple way to explore the menu, find the restaurant, and check prices before ordering.",
    features: [
      "Restaurant introduction and location details",
      "Popular menu items and special-offer sections",
      "Direct WhatsApp ordering links for menu enquiries",
      "Click-to-call contact information",
    ],
    tech: ["Responsive Web Design", "Restaurant Website", "Menu & Offers", "WhatsApp Ordering"],
    result: "Live restaurant website — menu discovery with direct WhatsApp ordering enquiries",
    metrics: [
      { label: "Menu highlights", value: "8" },
      { label: "Service area", value: "Kahna Nau, Lahore" },
      { label: "Order enquiries", value: "WhatsApp" },
    ],
    keywords: ["nice fast food", "broast", "restaurant", "lahore", "menu", "whatsapp ordering", "web design"],
    icon: Globe,
    image: niceBroastImg,
    imageAlt: "NICE Fast Food and Broast restaurant website homepage",
    badge: "Web Development · Restaurant",
    accent: "gold",
    gradient: "from-neon-gold/25 via-neon-teal/15 to-transparent",
    liveDemo: "https://nice-broast-bites-lahore.lovable.app",
    featured: true,
    priority: 118,
  },
  {
    id: "aurelle-restaurant-website",
    title: "Aurelle Restaurant Experience",
    category: "Web Development",
    tagline: "Restaurant Website · Menu · Reservations",
    shortDescription:
      "An editorial website for Aurelle, a London kitchen and wine bar — signature dishes, opening hours, reservations, and a digital dining concierge.",
    overview:
      "An immersive website for Aurelle, a modern kitchen and wine bar concept in London. The design leads with the dining atmosphere, makes signature dishes and opening hours easy to explore, and connects guests to reservations and a digital concierge for menu questions.",
    problemStatement:
      "A restaurant's website should communicate its atmosphere while making the menu, visit details, and the booking path easy to find.",
    features: [
      "Full-screen restaurant introduction and visual identity",
      "Signature dishes and categorized menu browsing",
      "Reservation calls to action and visit information",
      "Opening hours and location details",
      "Digital concierge for menu and dining questions",
    ],
    tech: ["Responsive Web Design", "Restaurant Website", "Menu Discovery", "Reservations", "AI Concierge"],
    result: "Live restaurant experience connecting menu exploration to reservations",
    metrics: [
      { label: "Menu categories", value: "5" },
      { label: "Location", value: "London" },
      { label: "Guest journey", value: "Menu → Reservation" },
    ],
    keywords: ["aurelle", "restaurant", "dining", "wine bar", "london", "reservations", "digital concierge"],
    icon: Globe,
    image: aurelleRestaurantImg,
    imageAlt: "Aurelle restaurant website with a candle-lit dining room and reservation button",
    badge: "Web Development · Hospitality",
    accent: "gold",
    gradient: "from-neon-gold/25 via-neon-emerald/15 to-transparent",
    liveDemo: "https://golden-table-dining-guide.lovable.app",
    featured: true,
    priority: 116,
  },
  {
    id: "marbrook-estates-real-estate-website",
    title: "Marbrook Estates Property Experience",
    category: "Web Development",
    tagline: "Real Estate · Neighborhood Discovery · Property Tours",
    shortDescription:
      "A real-estate discovery experience connecting neighborhood context, verified listings, property tours, and the path to move-in.",
    overview:
      "A real-estate website for Marbrook Estates, presenting the home-search journey as four connected stages: neighborhood discovery, verified property listings, immersive property tours, and move-in support — with local context on schools, commutes, and parks, plus listing details and tour options.",
    problemStatement:
      "Home seekers need more than a listing photo — they want to understand the neighborhood, inspect a property, and know what comes next.",
    features: [
      "Four-stage neighborhood-to-move-in website experience",
      "Neighborhood context for schools, commutes, and parks",
      "Property listing and verification highlights",
      "3D tour, room dimensions, and light-study information",
      "Calls to action for browsing listings and contacting an agent",
    ],
    tech: ["Responsive Web Design", "Real Estate Website", "Property Discovery", "Neighborhood Guides", "Tour Experience"],
    result: "Live discovery experience guiding buyers from neighborhood to move-in",
    metrics: [
      { label: "Journey stages", value: "4" },
      { label: "Markets presented", value: "40+" },
      { label: "Property journey", value: "Neighborhood → Move-in" },
    ],
    keywords: ["marbrook estates", "real estate", "property finder", "neighborhood", "home search", "3d tour"],
    icon: Building2,
    image: marbrookEstatesImg,
    imageAlt: "Marbrook Estates property discovery website showing a miniature neighborhood scene",
    badge: "Web Development · Real Estate",
    accent: "teal",
    gradient: "from-neon-teal/25 via-neon-gold/15 to-transparent",
    liveDemo: "https://real-estate-finder-16.lovable.app",
    featured: true,
    priority: 114,
  },
  {
    id: "azeem-inspiration-institute",
    title: "Azeem Inspiration Institute Website",
    category: "Web Development",
    tagline: "Education · Institute Website · Lahore",
    shortDescription:
      "The institute website for Azeem Inspiration Institute in Kahna Nau, Lahore — academic programs, admissions information, and a student-focused approach.",
    overview:
      "The public website for Azeem Inspiration Institute in Kahna Nau, Lahore. It introduces the academy and its leadership, presents programs for school, college, and ADP students, and gives families clear information on activities, fees, timings, location, and admissions.",
    problemStatement:
      "Students and families need a clear, welcoming place to understand the institute's programs and find practical admission details.",
    features: [
      "Institute introduction, leadership profile, and journey",
      "Program discovery for school, college, and ADP students",
      "Admission calls to action and contact information",
      "FAQs covering fees, schedules, programs, and location",
      "Student activities and learning approach",
    ],
    tech: ["Web Design", "Responsive Website", "Program Discovery", "Admissions Information"],
    result: "Live public website covering programs, fees, and admissions",
    metrics: [
      { label: "Student levels", value: "9th–ADP" },
      { label: "Location", value: "Kahna Nau, Lahore" },
      { label: "Key journey", value: "Programs & admissions" },
    ],
    keywords: ["website development", "education", "academy", "school", "college", "admissions", "lahore"],
    icon: Globe,
    image: azeemInstituteImg,
    imageAlt: "Azeem Inspiration Institute website homepage with institute introduction and program links",
    badge: "Web Development · Education",
    accent: "teal",
    gradient: "from-neon-teal/25 via-neon-emerald/15 to-transparent",
    liveDemo: "https://www.azeeminspirationinstitute.com/",
    featured: true,
    priority: 120,
  },
  {
    id: "real-estate-ai-agent",
    title: "Real Estate AI Agent",
    category: "Generative AI",
    secondaryCategories: ["NLP", "Python Projects"],
    tagline: "FastAPI · RAG · Agentic Workflows · Multi-Role",
    shortDescription:
      "Full-stack real estate platform with an AI chat assistant (property search, mortgage calculator, streaming answers), listings, bookings, complaint triage and automatic worker assignment.",
    overview:
      "A production-style Real Estate AI Agent that combines a conversational AI layer with complete property operations. Visitors chat with an AI assistant that searches properties, runs mortgage calculations and answers questions with live streaming. Customers browse listings and book viewings with double-booking protection; tenants file maintenance complaints with photos that the AI auto-categorizes and prioritizes; the system auto-assigns the best worker by skill, location and workload; and every update triggers email/SMS/push notifications. Role-based access (customer, tenant, worker, manager, admin) keeps each user scoped to their own data.",
    problemStatement:
      "Real-estate operations juggle listings, leads, viewings, and maintenance across disconnected tools. This platform unifies them behind one AI agent and one API — grounded in a ChromaDB RAG knowledge base — so inquiries convert to bookings and complaints resolve automatically.",
    modelArchitecture:
      "Client → JWT Auth → FastAPI → AI Agent (Groq / Mistral) → Tools (Property Search, Mortgage Calculator, Complaint Triage, Worker Assignment) → ChromaDB RAG → SQLite/PostgreSQL → Email/SMS/Push notifications.",
    features: [
      "AI chat assistant — property search, mortgage calculator, live streaming answers",
      "Property listings with detail views and booking/inquiry flow",
      "Lead management — tracks every visitor inquiry",
      "Appointment booking with double-booking protection",
      "Maintenance/complaint tracking with photo upload",
      "AI auto-categorization & priority for complaints",
      "Automatic worker assignment by skill, location & workload",
      "Email / SMS / push notifications on every update",
      "Role-based access: customer, tenant, worker, manager, admin",
      "JWT authentication, Docker-ready deployment",
    ],
    tech: [
      "Python",
      "FastAPI",
      "Groq",
      "Mistral AI",
      "ChromaDB",
      "RAG",
      "SQLite",
      "PostgreSQL",
      "JWT",
      "HTML",
      "CSS",
      "JavaScript",
      "Docker",
    ],
    result: "End-to-end AI-powered real estate operations platform",
    metrics: [
      { label: "Roles", value: "5" },
      { label: "LLMs", value: "Groq + Mistral" },
      { label: "Deploy", value: "Docker" },
    ],
    keywords: [
      "real estate",
      "ai agent",
      "rag",
      "chromadb",
      "groq",
      "mistral",
      "fastapi",
      "mortgage calculator",
      "appointment booking",
      "lead management",
      "role based access",
      "docker",
      "generative ai",
    ],
    icon: Building2,
    image: realEstateImg,
    imageAlt: "Real Estate AI Agent — dashboard with listings, AI chat and booking preview",
    badge: "Gen AI · Full-Stack Agent",
    accent: "emerald",
    gradient: "from-neon-emerald/25 via-neon-teal/15 to-transparent",
    github: "https://github.com/adiltariq234/real-estate-ai-agent",
    demoVideo: realEstateVideo,
    featured: true,
    priority: 105,
  },
  {
    id: "adilgpt",
    title: "AdilGPT — Production-Ready AI Assistant",
    category: "Generative AI",
    secondaryCategories: ["NLP", "Python Projects"],
    tagline: "FastAPI · LangGraph · Multi-LLM · RAG",
    shortDescription:
      "Production-ready AI assistant with FastAPI, LangGraph, Gemini/Groq/Mistral, RAG, JWT auth, long-term memory and streaming responses.",
    overview:
      "AdilGPT is a scalable, production-ready AI assistant that demonstrates the full stack of modern AI engineering: FastAPI backend, LangGraph agent orchestration, multi-LLM routing across Gemini, Groq and Mistral, a full RAG pipeline over ChromaDB, JWT authentication, long-term memory, streaming responses, Docker deployment and hardened security middleware.",
    problemStatement:
      "Most AI demos never reach production — they lack auth, streaming, memory, RAG, migrations or deployment. AdilGPT is the reference architecture for shipping a real AI product end-to-end.",
    modelArchitecture:
      "User → Frontend → FastAPI → JWT Auth → LangGraph Agent → (Gemini | Groq | Mistral) → Tools (Calculator, Memory, Search, RAG over ChromaDB) → SSE streaming → Frontend.",
    features: [
      "Multi-LLM support (Gemini, Groq, Mistral)",
      "LangGraph agent with tool routing",
      "Full RAG pipeline with ChromaDB",
      "JWT authentication & sessions",
      "Long-term per-user memory",
      "Streaming (SSE) responses",
      "PDF / DOCX / TXT ingestion",
      "SQLite + Alembic migrations",
      "Dockerized production deployment",
      "Security headers & rate limiting",
    ],
    tech: [
      "Python",
      "FastAPI",
      "LangGraph",
      "LangChain",
      "Google Gemini",
      "Groq",
      "Mistral AI",
      "ChromaDB",
      "SQLite",
      "Alembic",
      "Docker",
      "JWT",
    ],
    result: "End-to-end production AI assistant reference architecture",
    metrics: [
      { label: "AI Models", value: "7" },
      { label: "Endpoints", value: "25+" },
      { label: "Deploy", value: "Docker" },
    ],
    keywords: [
      "adilgpt",
      "chatgpt clone",
      "fastapi",
      "langgraph",
      "langchain",
      "gemini",
      "groq",
      "mistral",
      "rag",
      "chromadb",
      "jwt",
      "streaming",
      "generative ai",
      "ai assistant",
    ],
    icon: Sparkles,
    image: adilgptImg,
    imageAlt: "AdilGPT premium AI assistant dashboard preview",
    badge: "Flagship · Gen AI",
    accent: "gold",
    gradient: "from-neon-gold/25 via-neon-emerald/15 to-transparent",
    github: "https://github.com/adiltariq234/AdilGPT",
    liveDemo: "/adilgpt",
    featured: true,
    priority: 110,
  },
  {
    id: "ai-customer-support-agent",
    title: "Production-Ready AI Customer Support Agent",
    category: "Generative AI",
    secondaryCategories: ["NLP", "Python Projects"],
    tagline: "LLM Engineering · RAG · AI Agent",
    shortDescription:
      "Enterprise-grade AI support agent using RAG, semantic search, and LangGraph orchestration over a Qdrant + Mistral stack.",
    overview:
      "A production-ready AI Customer Support Agent that answers customer questions using Retrieval-Augmented Generation, semantic search, and modern LLM orchestration. It ingests company documents (PDF, Markdown, TXT, Web URLs), retrieves the most relevant context from a Qdrant vector database, and generates accurate, low-hallucination responses via Mistral AI — served through a FastAPI backend and a LangGraph workflow.",
    problemStatement:
      "Customers wait too long for answers, support teams burn cycles on repetitive questions, and knowledge is scattered across documents. Traditional chatbots fail because they lack real context — this agent grounds every reply in the company's own knowledge base.",
    dataset:
      "Bring-your-own knowledge base — PDF, Markdown, TXT, and Web URL loaders feed a Recursive Character Text Splitter and Sentence-Transformers embeddings into Qdrant.",
    modelArchitecture:
      "User → FastAPI → LangGraph workflow → Retriever (MMR) → Qdrant vector search → Relevant chunks → Prompt construction → Mistral AI LLM → Grounded response.",
    features: [
      "Retrieval-Augmented Generation (RAG)",
      "Semantic search with MMR retrieval",
      "Multi-format ingestion (PDF, TXT, Markdown, Web)",
      "LangGraph agent workflow orchestration",
      "FastAPI REST backend, Docker-ready",
      "Low-hallucination, context-aware answers",
      "Scalable Qdrant vector database",
      "Prompt engineering & template control",
    ],
    tech: [
      "Python",
      "FastAPI",
      "LangChain",
      "LangGraph",
      "Mistral AI",
      "Qdrant",
      "Sentence Transformers",
      "Docker",
    ],
    result: "Production-ready RAG backend with low-latency retrieval",
    metrics: [
      { label: "Architecture", value: "RAG + Agent" },
      { label: "Vector DB", value: "Qdrant" },
      { label: "LLM", value: "Mistral" },
    ],
    keywords: [
      "rag",
      "llm",
      "agent",
      "langgraph",
      "langchain",
      "qdrant",
      "mistral",
      "fastapi",
      "vector search",
      "semantic search",
      "generative ai",
      "customer support",
      "chatbot",
    ],
    icon: Bot,
    image: supportAgentImg,
    imageAlt:
      "Production-Ready AI Customer Support Agent — RAG architecture preview",
    badge: "Gen AI · RAG Agent",
    accent: "emerald",
    gradient: "from-neon-emerald/25 via-neon-gold/15 to-transparent",
    github:
      "https://github.com/adiltariq234/intelligent-workflow-hub/tree/main/python/Customers_support_agent",
    liveDemo:
      "https://drive.google.com/file/d/1Gg5xsNbOuwAnBXoh1Jk-NIdHAZQkFusY/view?usp=drive_link",
    demoVideo: supportAgentVideo,
    featured: true,
    priority: 100,
  },
  {
    id: "ai-college-assistant",
    title: "AI College Assistant",
    category: "Generative AI",
    secondaryCategories: ["NLP", "Python Projects"],
    tagline: "Conditional RAG · LangGraph · NLP",
    shortDescription:
      "Intelligent AI College Assistant using Conditional RAG and LangGraph to answer student queries from institutional knowledge with Groq LLM and Mistral embeddings.",
    overview:
      "An intelligent AI College Assistant built with Conditional RAG and LangGraph to answer student queries accurately using the institution's own knowledge base. The system intelligently decides when retrieval is required and generates fast, context-aware responses using Groq LLM and Mistral Embeddings — served through a FastAPI backend and a responsive HTML/CSS/JS frontend.",
    problemStatement:
      "Students struggle to get quick, accurate answers about courses, policies, deadlines and campus information scattered across PDFs and portals. This assistant routes each query intelligently — retrieving from the college knowledge base only when needed — for fast, grounded, context-aware answers.",
    dataset:
      "College knowledge base of PDF documents (handbooks, policies, prospectus, FAQs) chunked and embedded with Mistral Embeddings into a FAISS / ChromaDB vector store.",
    modelArchitecture:
      "Student query → FastAPI → LangGraph router → (Conditional) Retriever → FAISS/ChromaDB semantic search → Prompt construction → Groq LLM → Context-aware answer.",
    features: [
      "Conditional Retrieval-Augmented Generation (Conditional RAG)",
      "Intelligent query routing using LangGraph",
      "Semantic document retrieval",
      "Fast AI responses with Groq LLM",
      "Mistral embedding integration",
      "PDF knowledge base support",
      "Context-aware answer generation",
      "Modular production-ready architecture",
      "REST API with FastAPI",
      "Responsive frontend",
    ],
    tech: [
      "Python",
      "FastAPI",
      "LangChain",
      "LangGraph",
      "Conditional RAG",
      "Groq API",
      "Mistral Embeddings",
      "FAISS",
      "ChromaDB",
      "HTML",
      "CSS",
      "JavaScript",
    ],
    result: "Fast, grounded student Q&A with conditional retrieval",
    metrics: [
      { label: "Architecture", value: "Conditional RAG" },
      { label: "Orchestration", value: "LangGraph" },
      { label: "LLM", value: "Groq" },
    ],
    keywords: [
      "rag",
      "conditional rag",
      "langgraph",
      "langchain",
      "groq",
      "mistral",
      "embeddings",
      "faiss",
      "chromadb",
      "fastapi",
      "nlp",
      "generative ai",
      "college",
      "education",
      "assistant",
      "chatbot",
    ],
    icon: GraduationCap,
    image: collegeAssistantImg,
    imageAlt:
      "AI College Assistant — Conditional RAG and LangGraph architecture preview",
    badge: "Gen AI · Conditional RAG",
    accent: "gold",
    gradient: "from-neon-gold/25 via-neon-emerald/15 to-transparent",
    github:
      "https://github.com/adiltariq234/intelligent-workflow-hub/tree/main/python/College_Assistant",
    featured: true,
    priority: 95,
  },
  {
    id: "ai-skin-specialist",
    title: "AI Skin Specialist",
    category: "Multimodal AI",
    secondaryCategories: ["Generative AI", "Computer Vision", "NLP", "Python Projects"],
    tagline: "Voice · Image · Video Skin Consultation",
    shortDescription:
      "Multimodal AI dermatology assistant — analyze skin from images, voice notes, or short videos with confidence scores and grounded recommendations.",
    overview:
      "AI Skin Specialist is a multimodal skin consultation assistant. Users upload an image, record their voice, or submit a short video; the Python backend runs skin-condition classification and a Groq-powered LLM to produce symptoms, causes, precautions, next steps and a downloadable medical report. The frontend is a premium SaaS-style mini-app served at /ai-skin-specialist with a configurable backend URL.",
    problemStatement:
      "Access to fast, informed skin guidance is limited outside clinics. This assistant provides an educational triage layer with clear confidence scoring and disclaimers — never a substitute for a dermatologist, but a first look powered by modern multimodal AI.",
    features: [
      "Image analysis with drag-and-drop upload",
      "Voice consultation with in-browser recording",
      "Video analysis with frame-by-frame preview",
      "Streaming chatbot (Groq LLM)",
      "Confidence scores and precautions",
      "Printable / PDF medical report",
      "Local consultation history dashboard",
      "Configurable backend API base",
      "Responsive, dark-mode SaaS UI",
    ],
    tech: [
      "React",
      "TypeScript",
      "TailwindCSS",
      "Framer Motion",
      "ShadCN UI",
      "TanStack Query",
      "Python",
      "FastAPI",
      "Groq API",
    ],
    result: "End-to-end multimodal skin consultation experience",
    keywords: [
      "multimodal",
      "computer vision",
      "dermatology",
      "skin",
      "voice",
      "video",
      "groq",
      "rag",
      "healthcare",
    ],
    icon: Stethoscope,
    image: skinSpecialistImg,
    imageAlt: "AI Skin Specialist — multimodal dermatology assistant preview",
    badge: "Multimodal · Healthcare AI",
    accent: "teal",
    gradient: "from-neon-teal/25 via-neon-emerald/15 to-transparent",
    github:
      "https://github.com/adiltariq234/intelligent-workflow-hub/tree/main/python/Ai%20skin%20specialist",
    liveDemo: "/ai-skin-specialist",
    featured: true,
    priority: 98,
  },
  {
    id: "heart-disease-prediction",
    title: "Heart Disease Prediction System",
    category: "Machine Learning",
    secondaryCategories: ["Data Science"],
    tagline: "Healthcare AI",
    shortDescription:
      "ML system that analyzes patient health data to predict heart disease risk for early intervention.",
    overview:
      "An AI-powered Heart Disease Prediction System using supervised machine learning to analyze patient health indicators and predict the likelihood of heart disease. Designed to support early risk assessment and clinical decision-making with an interactive dashboard.",
    problemStatement:
      "Cardiovascular disease is the leading cause of death globally. Manual risk assessment is inconsistent — this project automates risk scoring from standard clinical inputs.",
    dataset:
      "UCI Heart Disease dataset (303 records, 14 features including age, cholesterol, resting BP, max heart rate, ST depression).",
    modelArchitecture:
      "Pipeline: StandardScaler → feature selection → Logistic Regression / Random Forest ensemble with cross-validated hyperparameter tuning.",
    features: [
      "Heart disease risk prediction",
      "Real-time prediction interface",
      "Data preprocessing & feature engineering",
      "ML model evaluation",
      "Interactive visualizations",
      "User-friendly dashboard",
    ],
    tech: ["Python", "Pandas", "NumPy", "Scikit-Learn", "Matplotlib"],
    metrics: [
      { label: "Accuracy", value: "88%" },
      { label: "ROC-AUC", value: "0.91" },
      { label: "Features", value: "14" },
    ],
    keywords: ["healthcare", "classification", "supervised", "risk", "medical"],
    icon: HeartPulse,
    image: heartImg,
    imageAlt: "Heart Disease Prediction System — ML healthcare illustration",
    badge: "ML · Healthcare",
    accent: "emerald",
    gradient: "from-neon-emerald/25 via-neon-teal/15 to-transparent",
    github:
      "https://github.com/adiltariq234/intelligent-workflow-hub/tree/main/python/Heart%20Disease%20Prediction%20App",
    featured: true,
    priority: 90,
  },
  {
    id: "cancer-prediction-model",
    title: "Cancer Prediction Model",
    category: "Machine Learning",
    secondaryCategories: ["Data Science"],
    tagline: "Predictive Healthcare ML",
    shortDescription:
      "ML system that analyzes medical diagnostic data to predict potential cancer cases with optimized performance.",
    overview:
      "A Machine Learning-based Cancer Prediction System designed to analyze medical diagnostic data and predict potential cancer cases. Demonstrates predictive analytics, healthcare AI, and end-to-end model optimization.",
    problemStatement:
      "Early cancer detection drastically improves survival rates. The model aids screening pipelines by flagging high-risk cases from diagnostic features.",
    dataset:
      "Breast Cancer Wisconsin Diagnostic dataset (569 samples, 30 numerical features from digitized FNA images).",
    modelArchitecture:
      "Pipeline: StandardScaler → PCA → Random Forest + Logistic Regression comparison with stratified k-fold CV.",
    features: [
      "Cancer risk prediction",
      "Medical data analysis",
      "Predictive modeling",
      "Model performance evaluation",
      "Data visualization",
      "Scalable architecture",
    ],
    tech: ["Python", "Pandas", "NumPy", "Scikit-Learn"],
    metrics: [
      { label: "Accuracy", value: "96%" },
      { label: "Precision", value: "0.97" },
      { label: "Recall", value: "0.95" },
    ],
    keywords: ["healthcare", "oncology", "classification", "diagnostic"],
    icon: Microscope,
    image: cancerImg,
    imageAlt: "Cancer Prediction Model — medical ML illustration",
    badge: "ML · Healthcare",
    accent: "gold",
    gradient: "from-neon-gold/25 via-neon-emerald/15 to-transparent",
    github:
      "https://github.com/adiltariq234/intelligent-workflow-hub/tree/main/python/cancer-predictor",
    featured: true,
    priority: 85,
  },
  {
    id: "wine-clustering-kmeans",
    title: "Wine Clustering Analysis Using K-Means",
    category: "Machine Learning",
    secondaryCategories: ["Data Science"],
    tagline: "Unsupervised Learning",
    shortDescription:
      "K-Means clustering project that groups wines by chemical properties and evaluates with Silhouette Score.",
    overview:
      "Wine Clustering Analysis using the K-Means algorithm to discover hidden patterns and group similar wines based on their chemical properties. Includes preprocessing, feature scaling, cluster & centroid visualization, and performance evaluation.",
    problemStatement:
      "Wineries need to group products by chemical profile for quality control and recommendation. Unsupervised clustering surfaces natural groupings without labels.",
    dataset:
      "UCI Wine dataset (178 samples, 13 chemical attributes such as alcohol, malic acid, flavanoids, color intensity).",
    modelArchitecture:
      "StandardScaler → K-Means (k=3) → Silhouette Score evaluation → 2D PCA projection for visualization.",
    features: [
      "Data preprocessing & EDA",
      "Feature scaling (StandardScaler)",
      "K-Means clustering (k=3)",
      "Cluster & centroid visualization",
      "Silhouette Score evaluation",
    ],
    tech: ["Python", "Pandas", "NumPy", "Scikit-Learn", "Matplotlib"],
    result: "Silhouette Score of 0.48 with 3 clusters",
    metrics: [
      { label: "Clusters", value: "3" },
      { label: "Silhouette", value: "0.48" },
      { label: "Features", value: "13" },
    ],
    keywords: ["unsupervised", "clustering", "kmeans", "eda"],
    icon: Wine,
    image: wineImg,
    imageAlt: "Wine Clustering Analysis — K-Means visualization preview",
    badge: "ML · Unsupervised",
    accent: "teal",
    gradient: "from-neon-teal/25 via-neon-emerald/15 to-transparent",
    github:
      "https://github.com/adiltariq234/intelligent-workflow-hub/blob/main/python/Machine_Learning/Wine_clustring_project.ipynb",
    priority: 70,
  },
  {
    id: "intelligent-workflow-hub",
    title: "Intelligent Workflow Hub",
    category: "Python Projects",
    secondaryCategories: ["Data Science"],
    tagline: "AI Web Application",
    shortDescription:
      "Streamlit-based AI workflow hub for automating tasks, tracking expenses and managing data pipelines.",
    overview:
      "An AI-powered workflow automation web app built with Python & Streamlit. Helps users automate repetitive tasks, track expenses, and manage workflows efficiently in a clean dashboard.",
    problemStatement:
      "Small teams juggle scattered tools for tasks, expenses and data work. This hub consolidates them into one AI-assisted dashboard.",
    features: [
      "Task automation",
      "Expense tracking",
      "Smart data processing",
      "User-friendly Streamlit UI",
    ],
    tech: ["Python", "Streamlit", "Pandas", "Automation"],
    keywords: ["streamlit", "automation", "dashboard", "productivity"],
    icon: Workflow,
    image: workflowImg,
    imageAlt: "Intelligent Workflow Hub — AI dashboard preview",
    badge: "Python · Streamlit",
    accent: "gold",
    gradient: "from-neon-gold/25 via-neon-emerald/15 to-transparent",
    github: "https://github.com/adiltariq234/intelligent-workflow-hub",
    priority: 60,
  },
  {
    id: "bank-management-system",
    title: "Bank Management System",
    category: "Python Projects",
    tagline: "CLI Application",
    shortDescription:
      "Python OOP-based CLI bank system with JSON persistence for accounts and transactions.",
    overview:
      "A Python-based Bank Management System that lets users create accounts, manage transactions, and persist data using JSON file handling. Demonstrates object-oriented programming and real-world banking operations.",
    problemStatement:
      "A teaching project showing how OOP, persistence and error handling come together in a real-world domain.",
    features: [
      "Account creation system",
      "Deposit & withdraw flow",
      "JSON-based persistence",
      "CLI banking operations",
      "Error handling & validation",
    ],
    tech: ["Python", "OOP", "JSON", "File I/O", "CLI"],
    keywords: ["python", "oop", "cli", "banking", "fundamentals"],
    icon: Banknote,
    image: bankImg,
    imageAlt: "Bank Management System — Python CLI app preview",
    badge: "Python · OOP",
    accent: "emerald",
    gradient: "from-neon-emerald/25 via-neon-teal/15 to-transparent",
    github:
      "https://github.com/adiltariq234/intelligent-workflow-hub/tree/main/python/Bank_Mangment",
    priority: 50,
  },
  {
    id: "noir-pantry-ai-shopping-agent",
    title: "Noir Pantry AI Shopping Agent",
    category: "Generative AI",
    secondaryCategories: ["Computer Vision", "Python Projects"],
    tagline: "LangChain Agent · Mistral AI · Vision · SQLite",
    shortDescription:
      "Conversational AI shopping assistant with tool-calling agent, multimodal photo search, SQLite catalogue and Streamlit UI.",
    overview:
      "Noir Pantry is an AI shopping assistant for a curated pantry catalogue. It combines natural-language interaction, an LLM-driven tool-calling agent, structured product data in SQLite, session-level conversational context, and image-based product lookup — all served through a single Streamlit web application.",
    problemStatement:
      "Traditional storefronts push the work onto the customer: search, then filter, then compare. Noir Pantry lets shoppers describe what they want in plain language, upload a photo, or ask follow-up questions — and the agent finds, rates, and checks out products for them.",
    modelArchitecture:
      "User → Streamlit UI → LangChain create_agent → ChatMistralAI (mistral-small-latest) → Tools (search_products, get_rating, describe_product_image, checkout) → SQLite store.db.",
    features: [
      "Conversational product discovery",
      "Tool-calling LangChain agent",
      "Filtered SQLite product search",
      "Ratings and review aggregation",
      "Photo search with vision model",
      "Off-topic image guard",
      "Session-scoped conversation memory",
      "Confirmation-gated checkout",
      "Password-protected admin orders view",
      "Deployed on Streamlit Cloud",
    ],
    tech: [
      "Python",
      "Streamlit",
      "LangChain",
      "langchain-mistralai",
      "Mistral AI",
      "SQLite",
      "python-dotenv",
      "Git",
    ],
    result: "End-to-end conversational AI shopping agent with vision search",
    metrics: [
      { label: "Agent Tools", value: "4" },
      { label: "Model", value: "mistral-small-latest" },
      { label: "Data Layer", value: "SQLite" },
    ],
    keywords: [
      "ai shopping agent",
      "langchain agent",
      "mistral ai",
      "vision",
      "multimodal",
      "sqlite",
      "streamlit",
      "ecommerce",
      "conversational ai",
      "tool calling",
    ],
    icon: ShoppingBag,
    image: noirPantryImg,
    imageAlt: "Noir Pantry AI Shopping Agent — LangChain and Mistral case study preview",
    badge: "Gen AI · Agent · Vision",
    accent: "teal",
    gradient: "from-neon-teal/25 via-neon-gold/15 to-transparent",
    github: "https://github.com/adiltariq234/-Noir-Pantry-AI-shopping-agent",
    liveDemo: "/noir-pantry",
    liveDemoLabel: "Noir Pantry case study",
    featured: true,
    priority: 92,
  },
];

/** Filter helper used by the UI. */
export function filterProjects(
  list: Project[],
  category: (typeof PROJECT_CATEGORIES)[number],
  query: string,
): Project[] {
  const q = query.trim().toLowerCase();
  return list.filter((p) => {
    const inCategory =
      category === "All Projects" ||
      p.category === category ||
      p.secondaryCategories?.includes(category as ProjectCategory);
    if (!inCategory) return false;
    if (!q) return true;
    const haystack = [
      p.title,
      p.shortDescription,
      p.overview,
      p.category,
      ...(p.secondaryCategories ?? []),
      ...p.tech,
      ...(p.keywords ?? []),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}
