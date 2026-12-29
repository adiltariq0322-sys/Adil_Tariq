// Semantic-cluster internal links (DigiSkills SEO Lectures 11/15:
// one intent per page, topic clusters over isolated keywords).
// Each blog post (informational intent) links to the one service page
// that owns the matching commercial intent, so the two never compete
// for the same query and authority flows post -> money page.
// scripts/prerender.mjs carries the same map for static snapshots —
// keep both in sync (validate-content.mjs checks the slugs match).
export const blogServiceCluster: Record<string, { href: string; label: string }> = {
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

// Short title-tag overrides for posts whose editorial title has no
// colon to split on (SERP fit, Lecture 12). H1 stays editorial.
// scripts/prerender.mjs carries the same map — keep in sync.
export const blogSeoTitles: Record<string, string> = {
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
