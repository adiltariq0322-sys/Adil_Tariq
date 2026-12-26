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
        href.startsWith("#") || href.startsWith("mailto:")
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
  title: "Get Instant Pricing — Websites, AI Agents & Automation | Xavan Solutions",
  description: "Instant pricing for business websites, AI voice receptionists, chatbots and automation for distinguished businesses in the USA, Canada, Australia and worldwide. Free 15-minute call.",
  snapshot: `<h1>Get Instant Pricing</h1><p>Websites, AI voice receptionists, chatbots and business automation for distinguished businesses in the USA, Canada, Australia and worldwide. See instant pricing, then book a free 15-minute call.</p><p><a href="/pricing">See all prices</a> · <a href="/">Home</a> · <a href="/blog">Blog</a></p>`,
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
  snapshot: `<h1>AdilGPT — Production-Ready AI Assistant</h1><p>A production-ready AI assistant case study. RAG chatbots and AI agents built for distinguished businesses in the USA, Canada, Australia and worldwide.</p><p><a href="/quote">Get Instant Pricing</a> · <a href="/blog">Blog</a></p>`,
}));
written.push(renderPage({
  path: "/ai-skin-specialist",
  title: "AI Skin Specialist — Voice, Image & Video Consultation | Xavan Solutions",
  description: "AI Skin Specialist case study: voice, image and video skin consultation built by Adil Tariq (Xavan Solutions).",
  snapshot: `<h1>AI Skin Specialist — Voice, Image &amp; Video Consultation</h1><p>An AI consultation case study using voice, image and video.</p><p><a href="/quote">Get Instant Pricing</a> · <a href="/blog">Blog</a></p>`,
}));
written.push(renderPage({
  path: "/noir-pantry",
  title: "Noir Pantry — AI Shopping Agent Case Study | Xavan Solutions",
  description: "Noir Pantry case study: an AI shopping agent built by Adil Tariq (Xavan Solutions) for distinguished e-commerce brands.",
  snapshot: `<h1>Noir Pantry — AI Shopping Agent Case Study</h1><p>An AI shopping agent case study for distinguished e-commerce brands.</p><p><a href="/quote">Get Instant Pricing</a> · <a href="/blog">Blog</a></p>`,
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
  title: "Missed Call Calculator — What Unanswered Calls Cost You | Xavan Solutions",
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
  title: "AI Receptionist Demo — Try the Sample Before You Buy | Xavan Solutions",
  description: "Try a clearly labelled sample restaurant booking assistant, run the missed-call calculator with your own numbers, and hear how an AI receptionist answers and books — before you pay anything.",
  snapshot:
    `<h1>AI receptionist demo: hear it before you commit</h1>` +
    `<p>Try the sample booking assistant, run your own numbers through the missed-call calculator, and read exactly how a call flows — then book a private consultation and our team builds the same demo on your own menu, services and booking rules.</p>` +
    `<h2>Sample demo — restaurant booking assistant</h2><p>This is a SAMPLE demo for a fictional restaurant — not a real client, and no real bookings are taken. It shows the conversation your guests would have: greeting, table size, date and time, name and phone, confirmation. <a href="/demo/restaurant/index.html">Open the sample demo</a>.</p>` +
    `<h2>How an AI receptionist call flows</h2><ul><li>Every call answered, evenings and weekends included, with AI disclosure.</li><li>Booked into your calendar with a caller confirmation (Standard $997 setup + $349/month).</li><li>Questions answered from your own hours, prices and policies.</li><li>Urgent or unusual calls flagged and handed to your team with the full summary.</li></ul>` +
    `<p>A live voice demo configured with your own greeting is arranged on your private consultation. Starter is $497 setup + $199/month — full numbers on the <a href="/pricing">pricing page</a>.</p>` +
    `<h2>Run your own numbers first</h2><p>The <a href="/missed-call-calculator">missed-call calculator</a> estimates what unanswered calls cost you each month, from your own numbers. No email needed, estimate labelled.</p>` +
    `<p><a href="/quote">Get Instant Pricing</a> · <a href="/integrations">Integrations</a> · <a href="/case-studies">Case studies</a></p>`,
}));
written.push(renderPage({
  path: "/integrations",
  title: "Integrations — WhatsApp, Google Calendar, n8n, Zapier & More | Xavan Solutions",
  description: "Named integrations for Xavan AI receptionists and chat agents: WhatsApp, website chat, Google Calendar booking, and automation through n8n, Make and Zapier — confirmed for your stack before quoting.",
  snapshot:
    `<h1>Integrations: where your bookings and enquiries land</h1>` +
    `<p>These are the tools our team actually builds on, named plainly. Anything not listed is confirmed for your exact stack on a private consultation before we quote.</p>` +
    `<h2>Channels your customers already use</h2><ul><li><strong>WhatsApp</strong> — instant replies, bookings and follow-up from your own prices and policies ($750 setup + $99/month).</li><li><strong>Website chat</strong> — the same trained agent on your existing website, no rebuild needed.</li><li><strong>Phone calls</strong> — AI voice receptionist on your existing number via forwarding, or a dedicated number.</li><li><strong>Missed-call text-back</strong> — unanswered callers texted within seconds ($99-$149/month).</li></ul>` +
    `<h2>Booking and records</h2><ul><li><strong>Google Calendar</strong> — live availability and booking on the Standard plan ($997 setup + $349/month), reminders against no-shows.</li><li><strong>Your CRM, through automation</strong> — Pro plan ($1,500 setup + $549/month); where your CRM offers an API or webhook, connected through the automation layer and confirmed with you first.</li><li><strong>n8n, Make and Zapier</strong> — visible workflows for lead follow-up, confirmations, review requests and hand-offs between your tools.</li><li><strong>Email and team alerts</strong> — every booking and urgent flag with the full summary.</li></ul>` +
    `<h2>What we will not claim</h2><p>No partner logos we have not earned, and no named integration listed until verified against your exact account and plan. Full pricing on the <a href="/pricing">pricing page</a>.</p>` +
    `<p><a href="/demo">Try the sample demo</a> · <a href="/quote">Get Instant Pricing</a></p>`,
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
    `<p>Same published pricing: AI receptionist from $497 setup + $199/month, chatbot and WhatsApp agent $750 setup + $99/month — <a href="/pricing">pricing page</a>. Try the <a href="/demo">sample demo</a> first.</p>`,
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
    `<p><a href="/demo">Try the sample demo</a> · <a href="/integrations">Integrations</a> · <a href="/pricing">Published pricing</a> · <a href="/quote">Get Instant Pricing</a></p>`,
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
      `<p><a href="/#contact">Book a Private Consultation</a> · <a href="/demo">See a Sample</a> · <a href="/">Home</a> · <a href="/blog">Blog</a></p>`,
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
    title: `${p.title} | Xavan Solutions`,
    description: p.excerpt,
    image: p.image,
    ogType: "article",
    snapshot: `<article><nav><a href="/">Home</a> / <a href="/blog">Blog</a>${p.category ? ` / ${esc(p.category)}` : ""}</nav><h1>${esc(p.title)}</h1><p><time datetime="${p.date}">${p.date}</time> · Adil Tariq${p.updated && p.updated !== p.date ? ` · Last updated <time datetime="${p.updated}">${p.updated}</time>` : ""}</p><h2>The short answer</h2><p>${esc(p.answer || p.excerpt)}</p><p><a href="/#contact">Book a Private Consultation</a> · <a href="/demo">See a Sample</a></p>${content}<h2>Written by Adil Tariq</h2><p>Founder of Xavan Solutions, a growing AI agency building AI voice receptionists, chat agents, signature websites and follow-up automation for distinguished businesses.</p><p><a href="/#contact">Book a Private Consultation</a> · <a href="/demo">See a Sample</a> · <a href="/pricing">See all published prices</a></p>${relatedHtml}<p><a href="/blog">All articles</a></p></article>`,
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
const homeBlogLinks = `<p><a href="/pricing">Pricing</a> · <a href="/local-seo">Local SEO</a> · <a href="/ai-seo">AI SEO</a> · <a href="/ai-receptionist-vs-answering-service">AI receptionist vs answering service</a> · <a href="/missed-call-calculator">Missed call calculator</a> · <a href="/demo">Live demo</a> · <a href="/integrations">Integrations</a> · <a href="/bilingual-ai-receptionist">Bilingual AI receptionist</a> · <a href="/case-studies">Case studies</a></p><p>Services by industry:</p><ul>${servicePages.map((p) => `<li><a href="/${p.slug}">${esc(p.label)}</a></li>`).join("")}</ul><p>Latest articles:</p><ul>${[...posts].sort((a, b) => b.date.localeCompare(a.date)).map((p) => `<li><a href="/blog/${p.slug}">${esc(p.title)}</a></li>`).join("")}</ul>`;
// Homepage static snapshot inside #root (same pattern as other routes):
// crawlers get a real single h1 + intro + internal links without JS;
// React replaces it on load.
// Testimonials mirror src/data/testimonials.ts (2026-12-18, permission
// confirmed; 360 ArkiDesign video work only, no website link).
const homeSnapshot = `<main data-prerender><h1>We help distinguished businesses get found, get calls and grow.</h1><p>Xavan Solutions is a growing AI agency founded and led by Adil Tariq, based in Lahore, Pakistan, serving distinguished businesses in the USA, Canada, Australia and worldwide remotely with AI receptionists and chat agents, business websites, and business automation.</p><p><a href="/#contact">Book a Private Consultation</a> · <a href="/demo">See a Sample</a> · <a href="/quote">Instant pricing</a></p><p>Founder credentials: Adil Tariq holds the Microsoft Azure Essentials Professional Certificate (Microsoft + LinkedIn Learning, December 2026), Deloitte Data Analytics Forage Virtual Experience Program (December 2026), and DigiSkills certificates in Cloud Computing, Data Analytics and Business Intelligence, and Artificial Intelligence using Python.</p><h2>Real clients. Real words.</h2><blockquote><p>"I had tried one or two other people before, but I was never satisfied with the work. Adil built it for the first time and, Mashallah, I liked it very much — it gave a truly professional feeling. I will keep working with him going forward."</p><p>Muhammad Azeem, Azeem Inspiration Institute — <a href="https://www.azeeminspirationinstitute.com/" target="_blank" rel="noopener noreferrer">azeeminspirationinstitute.com</a></p></blockquote><blockquote><p>"Since Adil built our store, Mashallah, our growth has started and keeps improving, step by step."</p><p>EverShine — <a href="https://www.evershines.shop" target="_blank" rel="noopener noreferrer">evershines.shop</a></p></blockquote><blockquote><p>"The video quality Adil delivered — Mashallah, I have not found this quality anywhere else. I liked it very much."</p><p>Ar. Raza Usman, 360 ArkiDesign — video work by Xavan Solutions</p></blockquote><h2>Choose the system you need</h2><p>AI voice receptionists and chat agents that answer and book every enquiry, business websites that turn searches into calls, and automation that follows up before leads go cold. AI Receptionist from $497 setup + $199/month; full numbers on the <a href="/pricing">pricing page</a>.</p><h2>Find your industry</h2><ul>${servicePages.map((p) => `<li><a href="/${p.slug}">${esc(p.label)}</a></li>`).join("")}</ul><h2>Three ways in — pick yours</h2><ol><li>You run on appointments — dental clinics, med spas and law firms: an AI receptionist answers, books and reminds, after hours too.</li><li>Your team is on the job, not the phone — HVAC, plumbing and restaurants: overflow answering and missed-call text-back so jobs stop leaking.</li><li>You sell online and need leads followed up — instant lead follow-up, AI search visibility and video ads, measured by bookings and sales.</li></ol><p><a href="/#contact">Book a Private Consultation</a> · <a href="/demo">See a Sample</a></p><h2>Four simple steps</h2><ol><li>Book a private consultation — a free 15-minute call about your business and the calls or enquiries you are losing.</li><li>See a sample first — a working demo on your own services, prices and booking rules before you commit.</li><li>We build and test your system with you, then connect it to your calendar and tools.</li><li>It answers, books and follows up around the clock, with a monthly report in plain numbers.</li></ol><h2>Questions, answered simply</h2><h3>What services does Xavan Solutions offer?</h3><p>Our core services are AI voice receptionists and chat agents, business websites, and business automation. Around that core we also deliver local and AI SEO, Flutter mobile apps, integrations and UGC video ads.</p><h3>How do we start working together?</h3><p>Use the contact form on the website or message us on WhatsApp. You’ll get a free demo and a custom quote within 2 days.</p><h3>How can I contact Xavan Solutions?</h3><p>Email adil@xavansolutions.com, WhatsApp 0370 6710778, or use the contact form on this page — you’ll get a reply within 24 hours.</p><h2>Book a Private Consultation</h2><p>Free 15-minute call, reply within 24 hours. <a href="/#contact">Book a Private Consultation</a> · <a href="/demo">See a Sample</a> · Email <a href="mailto:adil@xavansolutions.com">adil@xavansolutions.com</a> · WhatsApp <a href="https://wa.me/923706710778">+92 370 6710778</a></p></main>`;
writeFileSync(homePath, homeHtml
  .replace('<div id="root"></div>', `<div id="root">${homeSnapshot}</div>`)
  .replace("</noscript>", `${homeBlogLinks}</noscript>`));

// Real 404 page: dist/404.html, noindex, same dual CTA as the site.
{
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, "<title>Page not found | Xavan Solutions</title>");
  html = html.replace(/<meta name="description"[^>]*>/, '<meta name="robots" content="noindex" />');
  html = html.replace(/<link rel="canonical"[^>]*>/, "");
  html = html.replace('<div id="root"></div>', '<div id="root"><main data-prerender><p>404</p><h1>This page does not exist.</h1><p>The link may be old. Start here instead — no searching needed.</p><p><a href="/#contact">Book a Private Consultation</a> · <a href="/demo">See a Sample</a></p><p><a href="/">Home</a> · <a href="/pricing">Pricing</a> · <a href="/blog">Blog</a></p></main></div>');
  writeFileSync(join(dist, "404.html"), html);
}

// Sitemap: regenerate from the same post list so new posts can never be
// missing from sitemap.xml again (4 posts were missing on 2026-12-13).
const latestPostDate = posts.map((p) => p.date).sort().at(-1);
const sitemapUrls = [
  { loc: `${SITE}/`, lastmod: latestPostDate, changefreq: "weekly", priority: "1.0" },
  { loc: `${SITE}/quote`, lastmod: latestPostDate, changefreq: "monthly", priority: "0.9" },
  { loc: `${SITE}/pricing`, lastmod: "2026-12-20", changefreq: "monthly", priority: "0.9" },
  { loc: `${SITE}/blog`, lastmod: latestPostDate, changefreq: "weekly", priority: "0.9" },
  { loc: `${SITE}/missed-call-calculator`, lastmod: "2026-12-19", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE}/demo`, lastmod: "2026-12-20", changefreq: "monthly", priority: "0.9" },
  { loc: `${SITE}/integrations`, lastmod: "2026-12-20", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE}/bilingual-ai-receptionist`, lastmod: "2026-12-20", changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE}/case-studies`, lastmod: "2026-12-20", changefreq: "monthly", priority: "0.8" },
  ...servicePages.map((p) => ({ loc: `${SITE}/${p.slug}`, lastmod: p.updatedAt, changefreq: "monthly", priority: "0.8" })),
  ...posts.map((p) => ({ loc: `${SITE}/blog/${p.slug}`, lastmod: p.date, changefreq: "monthly", priority: "0.7" })),
];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls
  .map((u) => `  <url>\n    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""}\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`)
  .join("\n")}\n</urlset>\n`;
writeFileSync(join(dist, "sitemap.xml"), sitemapXml);
writeFileSync(join(root, "public", "sitemap.xml"), sitemapXml);

console.log(`prerender: wrote ${written.length} routes (${posts.length} blog posts), sitemap ${sitemapUrls.length} urls`);
