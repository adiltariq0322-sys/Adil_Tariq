// Prerender: generate a static HTML file per route after `vite build`.
// Each file is dist/index.html with route-specific title/meta/canonical/OG,
// BlogPosting JSON-LD for posts, and a readable content snapshot inside
// #root. The app uses createRoot().render(), which replaces #root content
// on load, so there is no hydration mismatch and chat/forms are untouched.
// Crawlers and AI answers get real per-route HTML without running JS.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const SITE = "https://xavansolutions.com";
const template = readFileSync(join(dist, "index.html"), "utf8");

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// --- parse blog metadata from src/data/blog.ts ---
const blogTs = readFileSync(join(root, "src/data/blog.ts"), "utf8");
const posts = [];
for (const chunk of blogTs.split(/\n  \{\n/).slice(1)) {
  const get = (k) => chunk.match(new RegExp(`${k}:\\s*\\n?\\s*"([^"]+)"`))?.[1];
  const slug = get("slug");
  if (!slug) continue;
  posts.push({ slug, title: get("title"), excerpt: get("excerpt"), date: get("date"), updated: get("updated"), category: get("category"), answer: get("answer"), image: get("image") || "/images/blog/smart-school-website-admissions-automation.webp" });
}
if (posts.length === 0) throw new Error("prerender: no blog posts parsed");

// --- tiny markdown -> HTML for the snapshot (headings, lists, links, bold) ---
function mdToHtml(md) {
  const body = md.replace(/^---[\s\S]*?---\s*/, "").replace(/^# .*\n+/, "");
  const inline = (t) =>
    esc(t)
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, text, href) =>
        href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || ((href.startsWith("/") || href.startsWith("https://xavansolutions.com/")) && !href.startsWith("/demo") && !href.startsWith("https://xavansolutions.com/demo"))
          ? `<a href="${href}">${text}</a>`
          : `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
  const out = [];
  let list = null;
  let table = null;
  for (const raw of body.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("|") && line.endsWith("|")) {
      const cells = line.slice(1, -1).split("|").map((c) => c.trim());
      if (cells.every((c) => /^:?-{3,}:?$/.test(c))) continue;
      if (!table) { table = []; out.push(table); }
      table.push(cells);
      continue;
    }
    table = null;
    const li = line.match(/^[-*] (.*)/) || line.match(/^\d+\. (.*)/);
    if (li) {
      if (!list) { list = []; out.push(list); }
      list.push(`<li>${inline(li[1].replace(/^\[[ x]\]\s*/i, ""))}</li>`);
      continue;
    }
    list = null;
    if (!line) continue;
    const h = line.match(/^(#{2,4}) (.*)/);
    if (h) out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`);
    else if (line.startsWith(">")) out.push(`<blockquote>${inline(line.replace(/^>\s*/, ""))}</blockquote>`);
    else if (line.startsWith("![")) continue;
    else out.push(`<p>${inline(line)}</p>`);
  }
  return out.map((b) => {
    if (!Array.isArray(b)) return b;
    if (Array.isArray(b[0])) {
      const [head, ...rows] = b;
      return `<table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    }
    return `<ul>${b.join("")}</ul>`;
  }).join("\n");
}

// Meta/OG descriptions get truncated by search engines past ~160 chars;
// blog excerpts run up to 302. Cut at a word boundary for the meta tags
// only — the excerpt itself (blog listing, BlogPosting schema) is unchanged.
const metaDescription = (s) =>
  s.length <= 160 ? s : s.slice(0, 157).replace(/\s+\S*$/, "") + "…";


// Semantic-cluster map: blog (informational) -> service page (commercial
// intent), one intent per page (Lectures 11/15). Same map as
// src/data/blogClusters.ts — validate-content.mjs checks they match.
const blogServiceCluster = {
  "what-is-a-rag-chatbot": { href: "/ai-receptionist-for-small-business", label: "AI receptionist & chat agents for your business" },
  "ai-voice-receptionist": { href: "/ai-receptionist-for-small-business", label: "AI receptionist for small business" },
  "whatsapp-ai-agent": { href: "/ai-lead-follow-up", label: "AI lead follow-up & speed-to-lead automation" },
  "automate-with-n8n": { href: "/ai-lead-follow-up", label: "AI lead follow-up automation" },
  "businesses-in-chatgpt": { href: "/ai-seo", label: "AI SEO — get found in AI answers" },
  "gemini-tasks-ai-calling-your-business": { href: "/ai-receptionist-for-small-business", label: "AI receptionist for small business" },
  "two-thirds-of-small-businesses-now-use-ai": { href: "/ai-receptionist-cost", label: "How much does an AI receptionist cost?" },
  "ai-shopping-agents-checkout": { href: "/ai-seo", label: "AI SEO — get found in AI answers" },
  "google-ai-answers-your-brand-search": { href: "/ai-seo", label: "AI SEO — get found in AI answers" },
  "chatgpt-ads-go-global-early-roi-warning": { href: "/ai-ugc-video-ads", label: "AI UGC video ads, done for you" },
  "gartner-only-4-percent-ai-roi-small-business": { href: "/ai-receptionist-cost", label: "How much does an AI receptionist cost?" },
  "smart-school-website-admissions-automation": { href: "/case-studies", label: "Case studies — real work, labelled honestly" },
  "chatgptforce-voice-crm-small-business": { href: "/ai-lead-follow-up", label: "AI lead follow-up & speed-to-lead automation" },
  "half-of-small-business-ai-tasks-now-autonomous": { href: "/ai-lead-follow-up", label: "AI lead follow-up automation" },
  "school-management-system-pakistan-parent-dashboard": { href: "/case-studies", label: "Case studies — real work, labelled honestly" },
  "always-on-ai-agent-small-business-lead-follow-up": { href: "/ai-lead-follow-up", label: "AI lead follow-up & speed-to-lead automation" },
  "ai-receptionist-for-dental-clinic": { href: "/dental-answering-service", label: "Dental answering service" },
  "ai-receptionist-for-hvac-plumbing-companies": { href: "/ai-receptionist-for-hvac", label: "AI receptionist for HVAC companies" },
  "ai-receptionist-for-salons": { href: "/ai-receptionist-for-med-spas", label: "AI receptionist for med spas" },
  "automate-google-review-replies": { href: "/local-seo", label: "Local SEO services" },
  "missed-call-text-back-for-small-business": { href: "/missed-call-text-back", label: "Missed call text back" },
  "ai-appointment-reminders-for-small-business": { href: "/patient-reactivation", label: "Patient reactivation service" },
  "ai-agent-setup-for-small-business": { href: "/ai-receptionist-for-small-business", label: "AI receptionist for small business" },
  "ai-phone-answering-for-restaurants": { href: "/restaurant-website-design", label: "Restaurant website design" },
  "ai-receptionist-for-auto-repair-shops": { href: "/missed-call-text-back", label: "Missed call text back" },
  "3d-walkthrough-website-for-listings": { href: "/ai-ugc-video-ads", label: "AI video ads, done for you" },
  "ai-receptionist-for-gyms": { href: "/ai-receptionist-for-small-business", label: "AI receptionist for small business" },
  "ai-search-optimization-for-dentists-get-recommended-by-chatgpt": { href: "/ai-seo", label: "AI SEO — get found in AI answers" },
};
// Title tag = primary search phrase (before the colon) + brand, so it
// fits the SERP instead of truncating mid-phrase (Lecture 12). The H1
// keeps the full editorial title.
const blogSeoTitles = {
  "ai-shopping-agents-checkout": "AI Shopping Agents & Checkout",
  "automate-google-review-replies": "Automate Google Review Replies with AI",
  "businesses-in-chatgpt": "Businesses in ChatGPT",
  "chatgpt-ads-go-global-early-roi-warning": "ChatGPT Ads Go Global",
  "chatgptforce-voice-crm-small-business": "ChatGPTforce Voice CRM",
  "gartner-only-4-percent-ai-roi-small-business": "Only 4% Got the Expected AI ROI",
  "gemini-tasks-ai-calling-your-business": "Google Gemini Tasks AI Calling",
  "google-ai-answers-your-brand-search": "Google AI Answers Your Brand Search",
  "half-of-small-business-ai-tasks-now-autonomous": "Half of Small-Business AI Is Autonomous",
  "smart-school-website-admissions-automation": "Smart School Website & Admissions",
  "two-thirds-of-small-businesses-now-use-ai": "Two-Thirds of Businesses Use AI",
  "what-is-a-rag-chatbot": "What Is a RAG Chatbot?",
};
const seoTitle = (title, slug) => `${blogSeoTitles[slug] ?? title.split(":")[0].trim()} | Xavan Solutions`;

function renderPage({ path, title, description: rawDescription, snapshot, jsonLd, ogType = "website", image }) {
  const description = metaDescription(rawDescription);
  let html = template;
  const url = SITE + path;
  const img = image ? (image.startsWith("http") ? image : SITE + image) : null;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  const setMeta = (re, tag) => { html = html.replace(re, tag); };
  setMeta(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`);
  setMeta(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`);
  setMeta(/<meta property="og:type"[^>]*>/, `<meta property="og:type" content="${ogType}" />`);
  setMeta(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}" />`);
  setMeta(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}" />`);
  setMeta(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(description)}" />`);
  setMeta(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(title)}" />`);
  setMeta(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${esc(description)}" />`);
  if (img) {
    setMeta(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${img}" />`);
    setMeta(/<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${img}" />`);
  }
  // hreflang alternates point at homepage variants; drop them off-homepage.
  html = html.replace(/\s*<link rel="alternate" hreflang="[^"]*"[^>]*>/g, "");
  // FAQ schema belongs to the homepage only. (The old tempered-greedy regex
  // silently failed, so blog pages shipped the homepage FAQPage schema —
  // found by BeyondSEO crawl 2026-12-13.)
  html = html.replace(/\s*<!-- Structured Data: FAQPage[^>]*-->/g, "");
  html = html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, (block) =>
    block.includes('"FAQPage"') ? "" : block
  );
  if (jsonLd) {
    html = html.replace("</head>", `    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n  </head>`);
  }
  html = html.replace('<div id="root"></div>', `<div id="root"><main data-prerender>${snapshot}</main></div>`);
  const outDir = join(dist, path);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "index.html"), html);
  return path;
}

const written = [];

// Static routes (titles mirror each page's document.title)
written.push(renderPage({
  path: "/quote",
  title: "Get Instant Pricing | Xavan Solutions",
  description: "Instant pricing for business websites, AI voice receptionists, chatbots and automation for distinguished businesses in the USA, Canada, Australia and worldwide. Free 15-minute call.",
  snapshot: `<h1>Get Instant Pricing</h1><p>Websites, AI voice receptionists, chatbots and business automation for distinguished businesses in the USA, Canada, Australia and worldwide. Pick a service and see a starting price right away — no email wall, no "contact us for pricing". Your final price is confirmed on a free 15-minute call and sent to you in writing afterwards.</p><h2>Published starting prices</h2><ul><li>AI receptionist: Starter $497 setup + $199/month, Standard $997 + $349/month with calendar booking, Pro $1,500 + $549/month multi-location with CRM.</li><li>Business website: 5 pages $1,200, 10 pages with booking $2,500, custom or store $4,500.</li><li>Chatbot / WhatsApp agent: $750 setup + $99/month. Missed-call text-back: $99–$149/month.</li><li>Local SEO: $497/month Starter, $897/month Growth. AI Visibility Audit $350 one-time, ongoing AI SEO $297/month — no ranking or citation guaranteed.</li></ul><h2>How the quote works</h2><p>Choose the system you need, answer a few plain questions about your business, and see the starting price instantly. Then book a private consultation: our team shows you a sample first, confirms the exact scope for your prices, policies and booking rules, and puts the final number in writing before you commit to anything.</p><p><a href="/pricing">See all prices</a> · <a href="/demo" target="_blank" rel="noopener noreferrer">See a Sample</a> · <a href="/missed-call-calculator">Missed call calculator</a> · <a href="/">Home</a> · <a href="/blog">Blog</a></p>`,
}));
// /contact — own intent (contact / book clinic consultation), kept separate
// from the homepage #contact section. Mirror title/meta in ContactPage.tsx.
written.push(renderPage({
  path: "/contact",
  title: "Contact Xavan Solutions — Book a Clinic Consultation",
  description: "Contact Xavan Solutions in 4 taps: what your dental or aesthetic clinic needs, its size, then WhatsApp or email. Instant confirmation, free 15-minute call.",
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Xavan Solutions",
    url: "https://xavansolutions.com/contact",
    about: { "@type": "Organization", name: "Xavan Solutions", url: "https://xavansolutions.com", email: "adil@xavansolutions.com", telephone: "+92 370 6710778" },
  },
  snapshot: `<h1>Contact Xavan Solutions</h1><p>Dental and aesthetic clinics: tell us in 4 taps what your clinic needs most, how big it is, and where to reply — WhatsApp or email, asked last so the form takes about 20 seconds. Instant confirmation, free 15-minute call, no obligation. Prefer direct contact? Email <a href="mailto:adil@xavansolutions.com">adil@xavansolutions.com</a> or message us on <a href="https://wa.me/923706710778" target="_blank" rel="noopener noreferrer">WhatsApp</a>.</p><h2>The 4 questions</h2><ol><li>What does your clinic need most? Missed calls answered, more bookings + follow-up, bring back past patients, clinic website / Google visibility, or not sure — advise me.</li><li>One detail about that need — missed calls per week, enquiry source and reply speed, past-patient list size, current website/Google situation, or (not sure) your biggest headache, which maps to a recommended first fix.</li><li>How big is your clinic? 1 location, 2–3 locations, or 4+ locations.</li><li>Where should we reply? WhatsApp number or email, with your name or clinic optional.</li></ol><h2>What happens next</h2><p>You get an instant confirmation and our team is notified immediately. On a free 15-minute call we look at your clinic's missed calls, bookings and follow-up, show a sample built around your services, and put the exact scope and final price in writing before you commit.</p><h2>Explore before you contact us</h2><ul><li><a href="/dental-answering-service">Dental answering service</a></li><li><a href="/ai-receptionist-for-med-spas">AI receptionist for med spas</a></li><li><a href="/patient-reactivation">Patient reactivation</a></li><li><a href="/pricing">Pricing, published plainly</a></li><li><a href="/demo" target="_blank" rel="noopener noreferrer">See a sample</a></li></ul><p>Xavan Solutions, Lahore, Pakistan — working remotely with clinics in the USA and worldwide.</p>`,
}));
written.push(renderPage({
  path: "/services",
  title: "Services for Dental & Aesthetic Clinics | Xavan Solutions",
  description: "Six systems for dental and aesthetic clinics: AI receptionist and booking, chat and WhatsApp agents, patient reactivation, clinic websites, local SEO and AI search, and video ads.",
  snapshot: `<h1>Six systems. One standard.</h1><p>One priority at a time. Each system is designed, built and supported by our team for distinguished businesses in the USA, Canada, Australia and worldwide.</p><ol><li><h2>01 AI Voice Reception &amp; Intelligent Booking</h2><p>A composed voice presence for your clinic — every call received with care, every appointment secured in your calendar, around the clock.</p><p><a href="/dental-answering-service">Learn more about AI Voice Reception &amp; Intelligent Booking</a></p></li><li><h2>02 Conversational Patient Engagement</h2><p>Thoughtful, immediate responses across your website and WhatsApp, in your clinic's own voice — with a seamless human hand-off whenever it matters.</p><p><a href="/ai-lead-follow-up">Learn more about Conversational Patient Engagement</a></p></li><li><h2>03 Patient Reactivation Systems</h2><p>A considered programme that reawakens dormant patients and unscheduled treatment plans, returning quiet lists to a full diary.</p><p><a href="/patient-reactivation">Learn more about Patient Reactivation Systems</a></p></li><li><h2>04 Conversion-Focused Clinic Websites</h2><p>A refined digital presence that presents your clinic with authority and quietly converts discerning visitors into enquiries.</p><p><a href="/dental-website-design">Learn more about Conversion-Focused Clinic Websites</a></p></li><li><h2>05 Local Visibility &amp; AI Search Presence</h2><p>Visibility where patients now look first \u2014 Google Maps, local search and AI answers \u2014 measured with clarity and reported with candour.</p><p><a href="/seo-for-dentists">Learn more about Local Visibility &amp; AI Search Presence</a></p></li><li><h2>06 Growth Content &amp; Video Studio</h2><p>Short-form film and social content produced to an exacting standard, and judged on enquiries generated — never on views alone.</p><p><a href="/ai-ugc-video-ads">Learn more about Growth Content &amp; Video Studio</a></p></li></ol><p>Also available \u2014 Workflow Automation \u00b7 Systems Integration \u00b7 Mobile Applications</p><p><a href="/contact">Request a Private Demo</a></p>`,
}));
written.push(renderPage({
  path: "/blog",
  title: "Blog — AI, automation & practical guides | Xavan Solutions",
  description: "Practical guides on AI chatbots, voice receptionists, WhatsApp agents and business automation for distinguished businesses.",
  snapshot: `<h1>Blog — AI, automation &amp; practical guides</h1><ul>${posts.map((p) => `<li><a href="/blog/${p.slug}">${esc(p.title)}</a> — ${esc(p.excerpt)}</li>`).join("")}</ul>`,
}));
written.push(renderPage({
  path: "/adilgpt",
  title: "AdilGPT — Production-Ready AI Assistant | Xavan Solutions",
  description: "AdilGPT is a production-ready AI assistant case study by Adil Tariq (Xavan Solutions) — RAG chatbots and AI agents for distinguished businesses.",
  snapshot: `<h1>AdilGPT — Production-Ready AI Assistant</h1><p>AdilGPT is a production-ready AI assistant case study by Adil Tariq, founder of Xavan Solutions: a FastAPI backend, LangGraph agent orchestration, multi-LLM routing across Gemini, Groq and Mistral, a full RAG pipeline over ChromaDB, JWT authentication, long-term memory and streaming responses.</p><h2>The problem it solves</h2><p>Most AI demos never reach production — they lack auth, streaming, memory, retrieval or deployment. AdilGPT is the reference architecture for shipping a real AI product end to end, and the same patterns sit behind the chat agents our team builds for distinguished businesses.</p><h2>What is inside</h2><ul><li>Multi-LLM support (Gemini, Groq, Mistral) with LangGraph tool routing</li><li>RAG over your own documents — PDF, DOCX and TXT ingestion into ChromaDB</li><li>JWT authentication, per-user long-term memory, SSE streaming responses</li><li>Docker deployment, security headers and rate limiting</li></ul><h2>Why it matters for your business</h2><p>A customer-facing chat agent needs exactly this grounding: answers from your own prices, policies and FAQs, a human hand-off when a question needs one, and records your team can trust. That is the <a href="/ai-receptionist-for-small-business">AI receptionist and chat agent</a> service, and the <a href="/blog/what-is-a-rag-chatbot">RAG chatbot guide</a> explains the retrieval part in plain English.</p><p><a href="/quote">Get Instant Pricing</a> · <a href="/case-studies">Case studies</a> · <a href="/blog">Blog</a></p>`,
}));
written.push(renderPage({
  path: "/ai-skin-specialist",
  title: "AI Skin Specialist | Xavan Solutions",
  description: "AI Skin Specialist case study: voice, image and video skin consultation built by Adil Tariq (Xavan Solutions).",
  snapshot: `<h1>AI Skin Specialist — Voice, Image &amp; Video Consultation</h1><p>AI Skin Specialist is a multimodal consultation case study by Xavan Solutions: a visitor uploads an image, records a voice note or submits a short video, and the Python backend runs skin-condition classification with a Groq-powered language model to produce symptoms, causes, precautions, next steps and a downloadable report — with confidence scores shown, not hidden.</p><h2>Honest limits</h2><p>It is an educational triage layer, never a substitute for a dermatologist, and it says so in the product. That honesty is deliberate: AI that states its confidence and its limits is AI a business can safely put in front of customers.</p><h2>What it proves</h2><ul><li>Voice, image and video input in one consultation flow</li><li>Streaming chat grounded in the analysis, not generic answers</li><li>Printable report and local consultation history</li><li>Responsive SaaS-style interface with a configurable backend</li></ul><p>The same multimodal pattern — see, listen, answer, hand over to a human — powers our <a href="/ai-receptionist-for-med-spas">AI receptionist for med spas</a> and <a href="/dental-answering-service">dental answering service</a>.</p><p><a href="/quote">Get Instant Pricing</a> · <a href="/case-studies">Case studies</a> · <a href="/blog">Blog</a></p>`,
}));
written.push(renderPage({
  path: "/noir-pantry",
  title: "Noir Pantry — AI Shopping Agent Case Study | Xavan Solutions",
  description: "Noir Pantry case study: an AI shopping agent built by Adil Tariq (Xavan Solutions) for distinguished e-commerce brands.",
  snapshot: `<h1>Noir Pantry — AI Shopping Agent Case Study</h1><p>Noir Pantry is an AI shopping agent case study by Xavan Solutions: shoppers describe what they want in plain language, upload a photo, or ask follow-up questions, and a LangChain tool-calling agent searches a structured SQLite catalogue, checks ratings, describes products from images and completes a confirmation-gated checkout.</p><h2>The problem it solves</h2><p>Traditional storefronts push the work onto the customer: search, filter, compare, repeat. A shopping agent reverses that — the customer states the need once and the agent does the finding, while session memory keeps the conversation coherent.</p><h2>What is inside</h2><ul><li>Conversational product discovery with filtered catalogue search</li><li>Photo search with a vision model, with an off-topic image guard</li><li>Ratings and review aggregation before checkout</li><li>Confirmation-gated checkout and a password-protected admin orders view</li></ul><p>For distinguished e-commerce brands, the commercial version of this pattern is <a href="/ai-lead-follow-up">AI lead follow-up</a> plus <a href="/ai-seo">AI SEO</a>, so AI answers can find and recommend your products. The <a href="/blog/ai-shopping-agents-checkout">AI shopping agents guide</a> covers where checkout by agent is heading.</p><p><a href="/quote">Get Instant Pricing</a> · <a href="/case-studies">Case studies</a> · <a href="/blog">Blog</a></p>`,
}));


// Pricing page (approved 2026-12-18): prices in readable HTML text, not
// only inside the JS quote tool. Keep in sync with src/pages/Pricing.tsx
// and src/data/quote.ts.
written.push(renderPage({
  path: "/pricing",
  title: "Pricing — AI Receptionist, Websites, SEO | Xavan Solutions",
  description: "Published pricing: AI receptionist from $497 setup + $199/month, websites from $1,200, local SEO from $497/month. No hidden numbers.",
  snapshot:
    `<h1>Pricing, published plainly</h1>` +
    `<p>Direct answer: an AI receptionist is $497 setup + $199/month (Starter), $997 + $349/month with calendar booking (Standard) or $1,500 + $549/month multi-location with CRM (Pro). Business websites are $1,200, $2,500 or $4,500; a chatbot/WhatsApp agent is $750 setup + $99/month; missed-call text-back is $99–$149/month; local SEO is $497 or $897/month; and the Xavan AI Visibility Audit is $350 one-time with ongoing AI SEO at $297/month.</p>` +
    `<p>Real starting prices, in writing. Your final price is confirmed on a free 15-minute call and sent to you in writing afterwards — no obligation. Email <a href="mailto:adil@xavansolutions.com">adil@xavansolutions.com</a>.</p>` +
    `<h2>AI Receptionist</h2><ul>` +
    `<li><strong>Starter — $497 setup + $199/month:</strong> answers calls, takes messages, minutes capped, works after hours.</li>` +
    `<li><strong>Standard — $997 setup + $349/month:</strong> everything in Starter plus calendar booking.</li>` +
    `<li><strong>Pro — $1,500 setup + $549/month:</strong> multi-location answering with CRM updates.</li></ul>` +
    `<h2>Business Website</h2><ul>` +
    `<li><strong>5 pages — $1,200</strong></li>` +
    `<li><strong>10 pages + booking — $2,500</strong></li>` +
    `<li><strong>Custom or store — $4,500</strong></li></ul>` +
    `<h2>Chatbot / WhatsApp Agent</h2><p>$750 setup + $99/month.</p>` +
    `<h2>Missed-Call Text-Back</h2><p>$99–$149/month.</p>` +
    `<h2>Local SEO</h2><ul><li><strong>Starter — $497/month</strong></li><li><strong>Growth — $897/month</strong></li></ul>` +
    `<h2>AI Visibility (AI SEO)</h2><p>Measured by share of voice — no ranking or citation is guaranteed.</p><ul><li><strong>Xavan AI Visibility Audit — $350 one-time:</strong> buyer questions sampled 5–10 times each, six-gap diagnosis, reputation-roots review, 30/60/90 fix list.</li><li><strong>Ongoing AI SEO — $297/month:</strong> one topic cluster per month, monthly share-of-voice report.</li></ul>` +
    `<h2>Pricing questions, answered exactly</h2>` +
    `<h3>How much does an AI receptionist cost?</h3><p>Starter is $497 setup + $199/month, Standard is $997 setup + $349/month with calendar booking and reminders, and Pro is $1,500 setup + $549/month for multi-location answering with CRM updates.</p>` +
    `<h3>How much does a business website cost?</h3><p>A 5-page website is $1,200, a 10-page website with booking is $2,500, and a custom website or online store is $4,500.</p>` +
    `<h3>How much does a chatbot or WhatsApp agent cost?</h3><p>A chatbot/WhatsApp agent trained on your business is $750 setup + $99/month. Missed-call text-back on its own is $99–$149/month.</p>` +
    `<h3>How much does local SEO cost?</h3><p>Local SEO Starter is $497/month and Growth is $897/month, including Google Business Profile work, local pages and a monthly report.</p>` +
    `<h3>How much does AI SEO cost?</h3><p>The Xavan AI Visibility Audit is $350 one-time — buyer questions sampled 5–10 times each, a six-gap diagnosis and a reputation-roots review. Ongoing AI SEO is $297/month. No ranking or citation in AI answers is guaranteed.</p>` +
    `<h3>Are these final prices?</h3><p>These are the published starting prices. Your final price is confirmed on a free 15-minute call and sent to you in writing afterwards, with no obligation.</p>` +
    // Real testimonials (2026-12-18, permission confirmed). Mirror of
    // src/data/testimonials.ts — change both. 360 ArkiDesign: video work
    // only, no website link.
    `<h2>In our clients' words</h2>` +
    `<blockquote><p>"I had tried one or two other people before, but I was never satisfied with the work. Adil built it for the first time and, Mashallah, I liked it very much — it gave a truly professional feeling. I will keep working with him going forward."</p><p>Muhammad Azeem, Azeem Inspiration Institute — <a href="https://www.azeeminspirationinstitute.com/" target="_blank" rel="noopener noreferrer">azeeminspirationinstitute.com</a></p></blockquote>` +
    `<blockquote><p>"Since Adil built our store, Mashallah, our growth has started and keeps improving, step by step."</p><p>EverShine — <a href="https://www.evershines.shop" target="_blank" rel="noopener noreferrer">evershines.shop</a></p></blockquote>` +
    `<blockquote><p>"The video quality Adil delivered — Mashallah, I have not found this quality anywhere else. I liked it very much."</p><p>Ar. Raza Usman, 360 ArkiDesign — video work by Xavan Solutions</p></blockquote>` +
    `<p><a href="/quote">Get instant pricing</a> · <a href="/ai-receptionist-vs-answering-service">AI receptionist vs answering service</a> · <a href="/">Home</a></p>`,
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      ["How much does an AI receptionist cost?", "Starter is $497 setup + $199/month, Standard is $997 setup + $349/month with calendar booking and reminders, and Pro is $1,500 setup + $549/month for multi-location answering with CRM updates."],
      ["How much does a business website cost?", "A 5-page website is $1,200, a 10-page website with booking is $2,500, and a custom website or online store is $4,500."],
      ["How much does a chatbot or WhatsApp agent cost?", "A chatbot/WhatsApp agent trained on your business is $750 setup + $99/month. Missed-call text-back on its own is $99–$149/month."],
      ["How much does local SEO cost?", "Local SEO Starter is $497/month and Growth is $897/month, including Google Business Profile work, local pages and a monthly report."],
      ["How much does AI SEO cost?", "The Xavan AI Visibility Audit is $350 one-time — buyer questions sampled 5–10 times each, a six-gap diagnosis and a reputation-roots review. Ongoing AI SEO is $297/month. No ranking or citation in AI answers is guaranteed."],
      ["Are these final prices?", "These are the published starting prices. Your final price is confirmed on a free 15-minute call and sent to you in writing afterwards, with no obligation."],
    ].map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
  },
}));


// Missed-call calculator (2026-12-19 competitor study): free tool page,
// snapshot mirrors src/pages/MissedCallCalculator.tsx incl. FAQ schema.
written.push(renderPage({
  path: "/missed-call-calculator",
  title: "Missed Call Calculator | Xavan Solutions",
  description: "Free missed call calculator: enter your calls per day, missed-call rate and average job value to estimate the revenue unanswered calls cost your business each month.",
  snapshot:
    `<h1>Missed call calculator: what unanswered calls cost you</h1>` +
    `<p>Every unanswered call is a customer deciding between you and the next name on the list. Enter your calls per day, how many go unanswered, what a booking is worth, and the share of missed callers who would have booked — the tool estimates the revenue at risk each month. No email needed.</p>` +
    `<h2>How the estimate works</h2><p>Calls per day x missed-call percentage x 30 days = missed calls per month, multiplied by the share who would have booked and by your average job value. It is an estimate from your own numbers, not a guarantee: your real figure depends on callbacks and online bookings.</p>` +
    `<h2>Compare it with the fix</h2><p>AI receptionist from $497 setup + $199/month; missed-call text-back $99-$149/month. Full numbers on the <a href="/pricing">pricing page</a>.</p>` +
    `<h2>Common questions</h2>` +
    `<h3>Is this my exact loss?</h3><p>No. It is an estimate built from your own numbers, meant to size the problem before you spend anything.</p>` +
    `<h3>What counts as a missed call?</h3><p>Any call nobody answers in time: busy front desk, lunch break, after hours, weekends, or a second call while the first is still going.</p>` +
    `<h3>How do I stop losing these calls?</h3><p>An AI receptionist that answers and books every call, plus missed-call text-back that texts unanswered callers within seconds.</p>` +
    `<p><a href="/ai-receptionist-for-med-spas">AI receptionist for med spas</a> · <a href="/ai-receptionist-for-law-firms">AI receptionist for law firms</a> · <a href="/missed-call-text-back">Missed call text back</a> · <a href="/quote">Get Instant Pricing</a></p>`,
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      { "@type": "Question", name: "How is the missed-call estimate calculated?", acceptedAnswer: { "@type": "Answer", text: "Calls per day x missed-call percentage x 30 days gives missed calls per month, multiplied by the share of missed callers who would have booked and by your average job value." } },
      { "@type": "Question", name: "Is this my exact loss?", acceptedAnswer: { "@type": "Answer", text: "No. It is an estimate built from your own numbers, meant to size the problem before you spend anything." } },
      { "@type": "Question", name: "What counts as a missed call?", acceptedAnswer: { "@type": "Answer", text: "Any call nobody answers in time: busy front desk, lunch break, after hours, weekends, or a second call while the first is still going." } },
      { "@type": "Question", name: "How do I stop losing these calls?", acceptedAnswer: { "@type": "Answer", text: "An AI receptionist that answers and books every call, plus missed-call text-back that texts unanswered callers within seconds." } },
    ],
  },
}));


// Trust pages (2026-12-20 competitor study): live demo, named integrations,
// Spanish bilingual, labelled case studies. Snapshots mirror
// src/pages/TrustPages.tsx. Sample demo labelled SAMPLE, never a client;
// Spanish voice tested before go-live; no invented numbers or logos.
written.push(renderPage({
  path: "/demo",
  title: "AI Receptionist Demo | Xavan Solutions",
  description: "Chat live with a real AI clinic receptionist demo — ask prices, hours and booking questions in your own words and language, then run the missed-call calculator before you pay anything.",
  snapshot:
    `<h1>AI clinic chatbot demo: ask it anything, live</h1>` +
    `<p>Chat with a real AI clinic receptionist — not a script. Type any question the way your patients would, in English, Roman Urdu or Spanish, and watch it understand and answer. Then book a private consultation and our team builds the same system on your clinic services, prices and booking rules.</p>` +
    `<h2>Live demo — AI clinic receptionist chatbot</h2><p>This is a SAMPLE demo for a fictional dental and aesthetic clinic (BrightSmile) — not a real client, and no real bookings are taken. It understands free-text questions, remembers the conversation, answers prices, hours and insurance from its clinic knowledge, and collects booking details step by step. A sample restaurant booking demo is also available: <a href="/demo/restaurant/index.html" target="_blank" rel="noopener noreferrer">open the restaurant sample</a>.</p>` +
    `<h2>How an AI receptionist call flows</h2><ul><li>Every call answered, evenings and weekends included, with AI disclosure.</li><li>Booked into your calendar with a caller confirmation (Standard $997 setup + $349/month).</li><li>Questions answered from your own hours, prices and policies.</li><li>Urgent or unusual calls flagged and handed to your team with the full summary.</li></ul>` +
    `<p>A live voice demo configured with your own greeting is arranged on your private consultation. Starter is $497 setup + $199/month — full numbers on the <a href="/pricing">pricing page</a>.</p>` +
    `<h2>Run your own numbers first</h2><p>The <a href="/missed-call-calculator">missed-call calculator</a> estimates what unanswered calls cost you each month, from your own numbers. No email needed, estimate labelled.</p>` +
    `<p><a href="/quote">Get Instant Pricing</a> · <a href="/integrations">Integrations</a> · <a href="/case-studies">Case studies</a></p>`,
}));
written.push(renderPage({
  path: "/integrations",
  title: "Integrations | Xavan Solutions",
  description: "Named integrations for Xavan AI receptionists and chat agents: WhatsApp, website chat, Google Calendar booking, and automation through n8n, Make and Zapier — confirmed for your stack before quoting.",
  snapshot:
    `<h1>Integrations: where your bookings and enquiries land</h1>` +
    `<p>These are the tools our team actually builds on, named plainly. Anything not listed is confirmed for your exact stack on a private consultation before we quote.</p>` +
    `<h2>Channels your customers already use</h2><ul><li><strong>WhatsApp</strong> — instant replies, bookings and follow-up from your own prices and policies ($750 setup + $99/month).</li><li><strong>Website chat</strong> — the same trained agent on your existing website, no rebuild needed.</li><li><strong>Phone calls</strong> — AI voice receptionist on your existing number via forwarding, or a dedicated number.</li><li><strong>Missed-call text-back</strong> — unanswered callers texted within seconds ($99-$149/month).</li></ul>` +
    `<h2>Booking and records</h2><ul><li><strong>Google Calendar</strong> — live availability and booking on the Standard plan ($997 setup + $349/month), reminders against no-shows.</li><li><strong>Your CRM, through automation</strong> — Pro plan ($1,500 setup + $549/month); where your CRM offers an API or webhook, connected through the automation layer and confirmed with you first.</li><li><strong>n8n, Make and Zapier</strong> — visible workflows for lead follow-up, confirmations, review requests and hand-offs between your tools.</li><li><strong>Email and team alerts</strong> — every booking and urgent flag with the full summary.</li></ul>` +
    `<h2>What we will not claim</h2><p>No partner logos we have not earned, and no named integration listed until verified against your exact account and plan. Full pricing on the <a href="/pricing">pricing page</a>.</p>` +
    `<p><a href="/demo" target="_blank" rel="noopener noreferrer">Try the sample demo</a> · <a href="/quote">Get Instant Pricing</a></p>`,
}));
written.push(renderPage({
  path: "/bilingual-ai-receptionist",
  title: "Bilingual AI Receptionist — English & Spanish | Xavan Solutions",
  description: "An AI receptionist and chat agent that serves your customers in English and Spanish: language matched from the first message, bookings confirmed in the caller's language, summaries for your team in English.",
  snapshot:
    `<h1>Bilingual AI receptionist for English and Spanish callers</h1>` +
    `<p>A caller who prefers Spanish and reaches an English-only front desk often hangs up and books elsewhere. Your AI receptionist and chat agent can meet that caller in their own language, from the first hello to the confirmation.</p>` +
    `<h2>How the bilingual flow works</h2><ul><li>Language matched from the first message — greeting, questions, booking and confirmation in English or Spanish.</li><li>Confirmations and reminders sent in the language the customer used.</li><li>Booking summaries and urgent flags arrive for your team in English.</li><li>Sensitive or urgent conversations handed to your team; the agent discloses it is an AI assistant.</li></ul>` +
    `<h2>Honest limits, stated plainly</h2><p>This is AI language support, not a native-speaker hire. Spanish voice is configured on your own greeting, services and booking scripts and tested with you before go-live — you approve the exact voice first. Chat in English and Spanish is available from day one.</p>` +
    `<p>Same published pricing: AI receptionist from $497 setup + $199/month, chatbot and WhatsApp agent $750 setup + $99/month — <a href="/pricing">pricing page</a>. Try the <a href="/demo" target="_blank" rel="noopener noreferrer">sample demo</a> first.</p>`,
}));
written.push(renderPage({
  path: "/case-studies",
  title: "Case Studies — Real Work, Labelled Honestly | Xavan Solutions",
  description: "Real Xavan Solutions work with honest labels: a live smart school system, the EverShine e-commerce store, and portfolio video work for 360 ArkiDesign. No invented numbers.",
  snapshot:
    `<h1>Case studies: real work, no invented numbers</h1>` +
    `<p>Every engagement below is real and named with permission. Where a number is not measured or client-reported, we do not print one. Sample demos are labelled SAMPLE and are never presented as clients.</p>` +
    `<h2>Azeem Inspiration Institute — smart school system + institute website</h2><p>A live school management system running admissions, attendance and fees, with a parent dashboard opened by school, guardian mobile, roll number and password — no app to install. Owner and principal views kept separate. <a href="https://www.azeeminspirationinstitute.com/" target="_blank" rel="noopener noreferrer">azeeminspirationinstitute.com</a></p>` +
    `<blockquote><p>"I had tried one or two other people before, but I was never satisfied with the work. Adil built it for the first time and, Mashallah, I liked it very much — it gave a truly professional feeling. I will keep working with him going forward."</p><p>Muhammad Azeem, Azeem Inspiration Institute</p></blockquote>` +
    `<h2>EverShine — e-commerce store</h2><p>A complete online store: product pages, offers and bundles, cart and cash-on-delivery checkout, automatic order confirmation emails, customer chat assistant, ongoing updates and support. <a href="https://www.evershines.shop" target="_blank" rel="noopener noreferrer">evershines.shop</a></p>` +
    `<blockquote><p>"Since Adil built our store, Mashallah, our growth has started and keeps improving, step by step."</p><p>EverShine, evershines.shop</p></blockquote>` +
    `<h2>360 ArkiDesign — video work by Xavan Solutions</h2><p>Portfolio video work for an architecture and interior practice led by Ar. Raza Usman. Video engagement only — their website was not built by our team, so we claim the film work and nothing beyond it.</p>` +
    `<blockquote><p>"The video quality Adil delivered — Mashallah, I have not found this quality anywhere else. I liked it very much."</p><p>Ar. Raza Usman, 360 ArkiDesign — video work by Xavan Solutions</p></blockquote>` +
    `<p><a href="/demo" target="_blank" rel="noopener noreferrer">Try the sample demo</a> · <a href="/integrations">Integrations</a> · <a href="/pricing">Published pricing</a> · <a href="/quote">Get Instant Pricing</a></p>`,
}));

// Service landing pages (2026-12-17 keyword research). Content comes
// from the same JSON the React page renders, so static snapshot, meta
// and schema can never drift from the live page.
const servicePages = JSON.parse(readFileSync(join(root, "src/data/services.json"), "utf8"));
const serviceBySlug = Object.fromEntries(servicePages.map((p) => [p.slug, p]));
for (const p of servicePages) {
  const relatedLinks = [
    ...p.related.map((s) => `<li><a href="/${s}">${esc(serviceBySlug[s].h1)}</a></li>`),
    ...p.blogLinks.map((b) => `<li><a href="/blog/${b.slug}">${esc(b.label)}</a></li>`),
  ].join("");
  written.push(renderPage({
    path: `/${p.slug}`,
    title: p.title,
    description: p.description,
    snapshot:
      `<h1>${esc(p.h1)}</h1>` +
      p.intro.map((t) => `<p>${esc(t)}</p>`).join("") +
      (p.spotlight
        ? `<section><p>${esc(p.spotlight.eyebrow)}</p><h2>${esc(p.spotlight.title)}</h2>` +
          p.spotlight.body.map((t) => `<p>${esc(t)}</p>`).join("") +
          (p.spotlight.points?.length
            ? `<ul>${p.spotlight.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`
            : "") +
          `</section>`
        : "") +
      (p.sections?.length
        ? p.sections.map((sec) =>
            `<section><p>${esc(sec.eyebrow)}</p><h2>${esc(sec.title)}</h2>` +
            sec.body.map((t) => `<p>${esc(t)}</p>`).join("") +
            (sec.points?.length ? `<ul>${sec.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "") +
            (sec.link ? `<p><a href="${sec.link.href}">${esc(sec.link.label)}</a></p>` : "") +
            `</section>`).join("")
        : "") +
      `<h2>Sound familiar?</h2><ul>${p.painPoints.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` +
      `<h2>What you get</h2><ul>${p.included.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` +
      `<h2>How it works</h2><ol>${p.steps.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>` +
      `<h2>Pricing, plainly</h2><p>${esc(p.pricing)}</p>` +
      `<h2>Common questions</h2>` +
      p.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("") +
      `<h2>Related</h2><ul>${relatedLinks}</ul>` +
      (p.demoLink ? `<p><a href="${p.demoLink.href}" target="_blank" rel="noopener noreferrer">${esc(p.demoLink.label)}</a></p>` : "") +
      `<p><a href="/#contact">Book a Private Consultation</a> · <a href="/demo" target="_blank" rel="noopener noreferrer">See a Sample</a> · <a href="/">Home</a> · <a href="/blog">Blog</a></p>`,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: p.h1,
        description: p.description,
        url: `${SITE}/${p.slug}`,
        provider: { "@type": "ProfessionalService", name: "Xavan Solutions", url: SITE + "/" },
        areaServed: ["US", "CA", "AU"],
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: p.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  }));
}

// Blog posts
posts.forEach((p, i) => {
  const mdPath = join(root, "src/content/blog", `${p.slug}.md`);
  const content = existsSync(mdPath) ? mdToHtml(readFileSync(mdPath, "utf8")) : `<p>${esc(p.excerpt)}</p>`;
  // Static related-post links in the snapshot: the React page has a
  // Related section, but a crawler that has not rendered JS yet only saw
  // "All articles". Neighbour links give every post ~3 inbound static
  // links from other posts, not just from the blog index (2026-12-16:
  // 22 URLs "Discovered - currently not indexed", so crawl paths matter).
  const n = posts.length;
  const related = [posts[(i + 1) % n], posts[(i + 2) % n], posts[(i - 1 + n) % n]];
  const relatedHtml = `<h2>Related posts</h2><ul>${related.map((r) => `<li><a href="/blog/${r.slug}">${esc(r.title)}</a></li>`).join("")}</ul>`;
  written.push(renderPage({
    path: `/blog/${p.slug}`,
    title: seoTitle(p.title, p.slug),
    description: p.excerpt,
    image: p.image,
    ogType: "article",
    snapshot: `<article><nav><a href="/">Home</a> / <a href="/blog">Blog</a>${p.category ? ` / ${esc(p.category)}` : ""}</nav><h1>${esc(p.title)}</h1><p><time datetime="${p.date}">${p.date}</time> · Adil Tariq${p.updated && p.updated !== p.date ? ` · Last updated <time datetime="${p.updated}">${p.updated}</time>` : ""}</p><h2>The short answer</h2><p>${esc(p.answer || p.excerpt)}</p><p><a href="/#contact">Book a Private Consultation</a> · <a href="/demo" target="_blank" rel="noopener noreferrer">See a Sample</a></p>${content}<h2>Written by Adil Tariq</h2><p>Founder of Xavan Solutions, a growing AI agency building AI voice receptionists, chat agents, signature websites and follow-up automation for distinguished businesses. Founder credentials include the Microsoft Azure Essentials Professional Certificate, Deloitte Data Analytics (Forage) and Claude Code 101 (Claude Academy, December 2026).</p><p><a href="/#contact">Book a Private Consultation</a> · <a href="/demo" target="_blank" rel="noopener noreferrer">See a Sample</a> · <a href="/pricing">See all published prices</a></p>${blogServiceCluster[p.slug] ? `<h2>The service behind this guide</h2><p><a href="${blogServiceCluster[p.slug].href}">${esc(blogServiceCluster[p.slug].label)}</a> — published pricing, sample first, no obligation.</p>` : ""}${relatedHtml}<p><a href="/blog">All articles</a></p></article>`,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: p.title,
      description: p.excerpt,
      datePublished: p.date,
      dateModified: p.updated || p.date,
      image: SITE + p.image,
      url: `${SITE}/blog/${p.slug}`,
      author: { "@type": "Person", name: "Adil Tariq", url: SITE + "/" },
      publisher: { "@type": "Organization", name: "Xavan Solutions" },
    },
  }));
});

// Homepage: inject a static list of every blog post into the <noscript>
// fallback of dist/index.html (source index.html is untouched, the React
// homepage is unchanged). Non-JS crawlers/AI fetchers landing on "/" then
// have a direct crawl path to each post, not only via /blog.
const homePath = join(dist, "index.html");
const homeHtml = readFileSync(homePath, "utf8");
if (!homeHtml.includes("</noscript>")) throw new Error("prerender: homepage noscript not found");
const homeBlogLinks = `<p><a href="/pricing">Pricing</a> · <a href="/local-seo">Local SEO</a> · <a href="/ai-seo">AI SEO</a> · <a href="/ai-receptionist-vs-answering-service">AI receptionist vs answering service</a> · <a href="/missed-call-calculator">Missed call calculator</a> · <a href="/demo" target="_blank" rel="noopener noreferrer">Live demo</a> · <a href="/integrations">Integrations</a> · <a href="/bilingual-ai-receptionist">Bilingual AI receptionist</a> · <a href="/case-studies">Case studies</a></p><p>Services by industry:</p><ul>${servicePages.map((p) => `<li><a href="/${p.slug}">${esc(p.label)}</a></li>`).join("")}</ul><p>Latest articles:</p><ul>${[...posts].sort((a, b) => b.date.localeCompare(a.date)).map((p) => `<li><a href="/blog/${p.slug}">${esc(p.title)}</a></li>`).join("")}</ul>`;
// Homepage static snapshot inside #root (same pattern as other routes):
// crawlers get a real single h1 + intro + internal links without JS;
// React replaces it on load.
// Testimonials mirror src/data/testimonials.ts (2026-12-18, permission
// confirmed; 360 ArkiDesign video work only, no website link).
const homeSnapshot = `<main data-prerender><h1>Every missed call, answered. Every patient, booked.</h1><p>A composed, always-available receptionist for dental and aesthetic clinics \u2014 every enquiry answered promptly and guided to a booked appointment. AI Receptionist \u2014 from $497 setup + $199/month.</p><p>Xavan Solutions is a growing AI agency founded and led by Adil Tariq, based in Lahore, Pakistan, serving distinguished businesses in the USA, Canada, Australia and worldwide remotely with AI receptionists and chat agents, business websites, and business automation.</p><p><a href="/#contact">Book a Private Consultation</a> · <a href="/demo" target="_blank" rel="noopener noreferrer">See a Sample</a> · <a href="/quote">Instant pricing</a></p><p>Founder credentials: Adil Tariq holds the Microsoft Azure Essentials Professional Certificate (Microsoft + LinkedIn Learning, December 2026), Deloitte Data Analytics Forage Virtual Experience Program (December 2026), and DigiSkills certificates in Cloud Computing, Data Analytics and Business Intelligence, and Artificial Intelligence using Python. He also completed Claude Code 101 (Claude Academy course completion badge, December 2026 — <a href="https://academy.claude.com/verify/1947df2c160ddabd959584f116726051" target="_blank" rel="noopener noreferrer">verify badge</a>).</p><h2>Real clients. Real words.</h2><blockquote><p>"I had tried one or two other people before, but I was never satisfied with the work. Adil built it for the first time and, Mashallah, I liked it very much — it gave a truly professional feeling. I will keep working with him going forward."</p><p>Muhammad Azeem, Azeem Inspiration Institute — <a href="https://www.azeeminspirationinstitute.com/" target="_blank" rel="noopener noreferrer">azeeminspirationinstitute.com</a></p></blockquote><blockquote><p>"Since Adil built our store, Mashallah, our growth has started and keeps improving, step by step."</p><p>EverShine — <a href="https://www.evershines.shop" target="_blank" rel="noopener noreferrer">evershines.shop</a></p></blockquote><blockquote><p>"The video quality Adil delivered — Mashallah, I have not found this quality anywhere else. I liked it very much."</p><p>Ar. Raza Usman, 360 ArkiDesign — video work by Xavan Solutions</p></blockquote><h2>Six systems. One standard.</h2><ol><li><a href="/dental-answering-service">01 AI Voice Reception &amp; Intelligent Booking</a> \u2014 every call answered promptly, day and night, with appointments booked directly into your calendar.</li><li><a href="/ai-lead-follow-up">02 Conversational Patient Engagement</a> \u2014 website and WhatsApp enquiries answered in minutes, in your clinic\u2019s voice.</li><li><a href="/patient-reactivation">03 Patient Reactivation Systems</a> \u2014 dormant patients and unscheduled treatment plans followed up systematically.</li><li><a href="/dental-website-design">04 Conversion-Focused Clinic Websites</a> \u2014 a composed, fast website that turns visits into enquiries.</li><li><a href="/seo-for-dentists">05 Local Visibility &amp; AI Search Presence</a> \u2014 visibility on Google Maps, local search and AI answers.</li><li><a href="/ai-ugc-video-ads">06 Growth Content &amp; Video Studio</a> \u2014 short-form video measured on enquiries, not views.</li></ol><p>Also available \u2014 Workflow Automation \u00b7 Systems Integration \u00b7 Mobile Applications. Full numbers on the <a href="/pricing">pricing page</a>; all six systems on the <a href="/services">services page</a>.</p><h2>Find your industry</h2><ul>${servicePages.map((p) => `<li><a href="/${p.slug}">${esc(p.label)}</a></li>`).join("")}</ul><h2>Three ways in — pick yours</h2><ol><li>You run on appointments — dental clinics, med spas and law firms: an AI receptionist answers, books and reminds, after hours too.</li><li>Your team is on the job, not the phone — HVAC, plumbing and restaurants: overflow answering and missed-call text-back so jobs stop leaking.</li><li>You sell online and need leads followed up — instant lead follow-up, AI search visibility and video ads, measured by bookings and sales.</li></ol><p><a href="/#contact">Book a Private Consultation</a> · <a href="/demo" target="_blank" rel="noopener noreferrer">See a Sample</a></p><h2>Four simple steps</h2><ol><li>Book a private consultation — a free 15-minute call about your business and the calls or enquiries you are losing.</li><li>See a sample first — a working demo on your own services, prices and booking rules before you commit.</li><li>We build and test your system with you, then connect it to your calendar and tools.</li><li>It answers, books and follows up around the clock, with a monthly report in plain numbers.</li></ol><h2>Questions, answered simply</h2><h3>What services does Xavan Solutions offer?</h3><p>Our core services are AI voice receptionists and chat agents, business websites, and business automation. Around that core we also deliver local and AI SEO, Flutter mobile apps, integrations and UGC video ads.</p><h3>How do we start working together?</h3><p>Use the contact form on the website or message us on WhatsApp. You’ll get a free demo and a custom quote within 2 days.</p><h3>How can I contact Xavan Solutions?</h3><p>Email adil@xavansolutions.com, WhatsApp 0370 6710778, or use the contact form on this page — you get an instant confirmation and our team is notified immediately.</p><h2>Book a Private Consultation</h2><p>Free 15-minute call, instant confirmation. <a href="/#contact">Book a Private Consultation</a> · <a href="/demo" target="_blank" rel="noopener noreferrer">See a Sample</a> · Email <a href="mailto:adil@xavansolutions.com">adil@xavansolutions.com</a> · WhatsApp <a href="https://wa.me/923706710778" target="_blank" rel="noopener noreferrer">+92 370 6710778</a></p></main>`;
writeFileSync(homePath, homeHtml
  .replace('<div id="root"></div>', `<div id="root">${homeSnapshot}</div>`)
  .replace("</noscript>", `${homeBlogLinks}</noscript>`));

// Real 404 page: dist/404.html, noindex, same dual CTA as the site.
{
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, "<title>Page not found | Xavan Solutions</title>");
  html = html.replace(/<meta name="description"[^>]*>/, '<meta name="robots" content="noindex" />');
  html = html.replace(/<link rel="canonical"[^>]*>/, "");
  html = html.replace('<div id="root"></div>', '<div id="root"><main data-prerender><p>404</p><h1>This page does not exist.</h1><p>The link may be old. Start here instead — no searching needed.</p><p><a href="/#contact">Book a Private Consultation</a> · <a href="/demo" target="_blank" rel="noopener noreferrer">See a Sample</a></p><p><a href="/">Home</a> · <a href="/pricing">Pricing</a> · <a href="/blog">Blog</a></p></main></div>');
  writeFileSync(join(dist, "404.html"), html);
}

// Sitemap: regenerate from the same post list so new posts can never be
// missing from sitemap.xml again (4 posts were missing on 2026-12-13).
const latestPostDate = posts.map((p) => p.date).sort().at(-1);
const sitemapUrls = [
  { loc: `${SITE}/`, lastmod: latestPostDate, changefreq: "weekly", priority: "1.0" },
  { loc: `${SITE}/quote`, lastmod: latestPostDate, changefreq: "monthly", priority: "0.9" },
  { loc: `${SITE}/pricing`, lastmod: "2026-12-20", changefreq: "monthly", priority: "0.9" },
  { loc: `${SITE}/services`, lastmod: "2027-01-01", changefreq: "monthly", priority: "0.9" },
  { loc: `${SITE}/contact`, lastmod: "2026-12-27", changefreq: "monthly", priority: "0.9" },
  { loc: `${SITE}/blog`, lastmod: latestPostDate, changefreq: "weekly", priority: "0.9" },
  { loc: `${SITE}/missed-call-calculator`, lastmod: "2026-12-19", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE}/demo`, lastmod: "2026-12-20", changefreq: "monthly", priority: "0.9" },
  { loc: `${SITE}/integrations`, lastmod: "2026-12-20", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE}/bilingual-ai-receptionist`, lastmod: "2026-12-20", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE}/case-studies`, lastmod: "2026-12-20", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE}/adilgpt`, lastmod: "2026-12-26", changefreq: "monthly", priority: "0.6" },
  { loc: `${SITE}/ai-skin-specialist`, lastmod: "2026-12-26", changefreq: "monthly", priority: "0.6" },
  { loc: `${SITE}/noir-pantry`, lastmod: "2026-12-26", changefreq: "monthly", priority: "0.6" },
  ...servicePages.map((p) => ({ loc: `${SITE}/${p.slug}`, lastmod: p.updatedAt, changefreq: "monthly", priority: "0.8" })),
  ...posts.map((p) => ({ loc: `${SITE}/blog/${p.slug}`, lastmod: p.date, changefreq: "monthly", priority: "0.7" })),
];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls
  .map((u) => `  <url>\n    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""}\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`)
  .join("\n")}\n</urlset>\n`;
writeFileSync(join(dist, "sitemap.xml"), sitemapXml);
writeFileSync(join(root, "public", "sitemap.xml"), sitemapXml);

console.log(`prerender: wrote ${written.length} routes (${posts.length} blog posts), sitemap ${sitemapUrls.length} urls`);
