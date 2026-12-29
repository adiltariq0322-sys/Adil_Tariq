// Blog posts. Markdown bodies live in src/content/blog/*.md (imported raw);
// metadata is kept here so new posts only need a file + one entry.
// The daily blog cron writes drafts to ~/workspace/adil-tariq-ai/blog-drafts/;
// publishing a draft means copying its .md here and adding an entry below.
import ragChatbotMd from "../content/blog/what-is-a-rag-chatbot.md?raw";
import voiceMd from "../content/blog/ai-voice-receptionist.md?raw";
import whatsappMd from "../content/blog/whatsapp-ai-agent.md?raw";
import n8nMd from "../content/blog/automate-with-n8n.md?raw";
import chatgptBizMd from "../content/blog/businesses-in-chatgpt.md?raw";
import geminiTasksMd from "../content/blog/gemini-tasks-ai-calling-your-business.md?raw";
import smbAiMd from "../content/blog/two-thirds-of-small-businesses-now-use-ai.md?raw";
import shoppingAgentsMd from "../content/blog/ai-shopping-agents-checkout.md?raw";
import brandSearchMd from "../content/blog/google-ai-answers-your-brand-search.md?raw";
import chatgptAdsMd from "../content/blog/chatgpt-ads-go-global-early-roi-warning.md?raw";
import gartnerRoiMd from "../content/blog/gartner-only-4-percent-ai-roi-small-business.md?raw";
import schoolMd from "../content/blog/smart-school-website-admissions-automation.md?raw";
import chatgptforceMd from "../content/blog/chatgptforce-voice-crm-small-business.md?raw";
import autonomousMd from "../content/blog/half-of-small-business-ai-tasks-now-autonomous.md?raw";
import schoolParentMd from "../content/blog/school-management-system-pakistan-parent-dashboard.md?raw";
import alwaysOnMd from "../content/blog/always-on-ai-agent-small-business-lead-follow-up.md?raw";
import dentalReceptionistMd from "../content/blog/ai-receptionist-for-dental-clinic.md?raw";
import hvacPlumbingMd from "../content/blog/ai-receptionist-for-hvac-plumbing-companies.md?raw";
import salonReceptionistMd from "../content/blog/ai-receptionist-for-salons.md?raw";
import googleReviewRepliesMd from "../content/blog/automate-google-review-replies.md?raw";
import missedCallTextBackMd from "../content/blog/missed-call-text-back-for-small-business.md?raw";
import appointmentRemindersMd from "../content/blog/ai-appointment-reminders-for-small-business.md?raw";
import agentSetupMd from "../content/blog/ai-agent-setup-for-small-business.md?raw";
import restaurantPhoneMd from "../content/blog/ai-phone-answering-for-restaurants.md?raw";
import autoRepairMd from "../content/blog/ai-receptionist-for-auto-repair-shops.md?raw";
import walkthrough3dMd from "../content/blog/3d-walkthrough-website-for-listings.md?raw";
import gymReceptionistMd from "../content/blog/ai-receptionist-for-gyms.md?raw";
import dentistAiSearchMd from "../content/blog/ai-search-optimization-for-dentists-get-recommended-by-chatgpt.md?raw";

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  image: string;
  // Real pixel size of the cover image (all current covers are 2048x1152);
  // rendered as width/height attributes so the browser reserves space.
  imageWidth: number;
  imageHeight: number;
  content: string;
  // Optional BeingGuru-style fields (2026-12-25 template). Existing posts
  // work without them: answer falls back to excerpt, updated to date, and
  // a "## FAQ" markdown section is lifted into the FAQ accordion.
  category?: string;
  updated?: string;
  answer?: string;
  faq?: { q: string; a: string }[];
};

const stripFrontmatter = (md: string) =>
  md
    .replace(/^---[\s\S]*?---\s*/, "")
    // Each .md body opens with "# <title>" and BlogPost.tsx already
    // renders post.title as the page <h1>; drop the duplicate so the
    // rendered post has exactly one H1 (crawler: multiple_h1_review).
    .replace(/^# .*\n+/, "");

export const blogPosts: BlogPost[] = [
  {
    slug: "what-is-a-rag-chatbot",
    title: "What is a RAG chatbot — and why your business needs one",
    excerpt:
      "A RAG chatbot answers your customers using your own documents — your prices, policies and FAQs — so the answers are accurate, not guessed.",
    date: "2026-11-19",
    image: "/images/blog/rag-chatbot.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(ragChatbotMd),
  },
  {
    slug: "ai-voice-receptionist",
    title: "Never miss a customer call again: AI voice receptionists",
    excerpt:
      "An AI voice receptionist answers every call, takes bookings and messages, and hands over to a human when it matters — so a missed call stops being a lost customer.",
    date: "2026-11-19",
    image: "/images/blog/ai-voice-receptionist.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(voiceMd),
  },
  {
    slug: "whatsapp-ai-agent",
    title: "WhatsApp AI agents: instant replies, bookings and follow-ups",
    excerpt:
      "Your customers already message you on WhatsApp. A WhatsApp AI agent replies instantly, takes bookings and follows up — even when your team is busy or off duty.",
    date: "2026-11-19",
    image: "/images/blog/whatsapp-ai-agent.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(whatsappMd),
  },
  {
    slug: "automate-with-n8n",
    title: "Automating the boring work: how small businesses save hours with n8n",
    excerpt:
      "n8n connects the apps you already use and moves routine work between them automatically — so enquiries, bookings and follow-ups stop depending on someone remembering to do them.",
    date: "2026-11-19",
    image: "/images/blog/automate-n8n.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(n8nMd),
  },
  {
    slug: "businesses-in-chatgpt",
    title: "ChatGPT just became a storefront — what your business should do about it",
    excerpt:
      "OpenAI launched Businesses in ChatGPT on November 10, 2026: businesses can now claim a verified profile inside ChatGPT, fix what the chatbot says about them, and — for eligible US sellers — run an AI sales agent. Here is what it means for a small business.",
    date: "2026-11-20",
    image: "/images/blog/businesses-in-chatgpt.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(chatgptBizMd),
  },
  {
    slug: "gemini-tasks-ai-calling-your-business",
    title: "Google's AI is now phoning your business — is your front desk ready?",
    excerpt:
      "On November 17, 2026, Google made Gemini Tasks free: its AI can now phone a business, wait on hold, and book an appointment on a customer's behalf. Your next caller may not be a person at all — here is what that means for a small business.",
    date: "2026-11-21",
    image: "/images/blog/gemini-tasks-ai-calling-your-business.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(geminiTasksMd),
  },
  {
    slug: "two-thirds-of-small-businesses-now-use-ai",
    title: "Two-thirds of small businesses now use AI — the question is no longer if, but how well",
    excerpt:
      "Gusto's 2026 State of Small Business report, released November 12, found 67% of small businesses now use AI tools — but only 1 in 5 use them deeply, and only a quarter have an AI policy. For a small business, that gap is the opportunity.",
    date: "2026-11-22",
    image: "/images/blog/two-thirds-of-small-businesses-now-use-ai.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(smbAiMd),
  },
  {
    slug: "ai-shopping-agents-checkout",
    title: "Your next customer might be an AI agent — and it is already checking out",
    excerpt:
      "On November 4, 2026, Amazon opened a free portal letting AI shopping agents buy from your store, and Google switched on agent checkout in Canada the same day. The shopper may never visit your website — the agent decides from your product feed. Here is what a small business should do about it.",
    date: "2026-11-23",
    image: "/images/blog/ai-shopping-agents-checkout.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(shoppingAgentsMd),
  },
  {
    slug: "google-ai-answers-your-brand-search",
    title: "Google's AI now answers for your business before you do",
    excerpt:
      "Someone searches your business by name — and before they see your website, Google's AI writes a short summary about you, built from sources you don't control. Studies put it on more than 8 in 10 brand searches. Here's what that means, and how to take your first impression back.",
    date: "2026-11-24",
    image: "/images/blog/google-ai-answers-your-brand-search.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(brandSearchMd),
  },
  {
    slug: "chatgpt-ads-go-global-early-roi-warning",
    title: "ChatGPT Ads just went global — but the early numbers say test before you spend",
    excerpt:
      "OpenAI's November 25 update opened ChatGPT Business Agents to markets outside the US and added proper audience metrics — the same week early data showed most advertisers struggling to break even. Here is what a small business should actually do.",
    date: "2026-11-28",
    image: "/images/blog/chatgpt-ads-go-global-early-roi-warning.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(chatgptAdsMd),
  },
  {
    slug: "gartner-only-4-percent-ai-roi-small-business",
    title: "Only 4% of businesses got the AI return they expected — here's how to be one of them",
    excerpt:
      "Gartner found that just 4% of customer service teams achieved the ROI they expected from AI — even as AI spending jumped 38%. The problem isn't the technology. It's how most businesses buy and measure it. Here's the honest fix.",
    date: "2026-12-01",
    image: "/images/blog/gartner-only-4-percent-ai-roi-small-business.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(gartnerRoiMd),
  },
  {
    slug: "smart-school-website-admissions-automation",
    title: "What a smart school website should do — beyond a brochure with your phone number on it",
    excerpt:
      "Most school websites are a digital brochure. Parents visit, find nothing they need, and call the school instead. A smart school website takes admissions, confirms them on WhatsApp, collects fees and publishes results — here is what to ask for.",
    date: "2026-12-01",
    image: "/images/blog/smart-school-website-admissions-automation.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(schoolMd),
  },
  {
    slug: "chatgptforce-voice-crm-small-business",
    title: "Your CRM just learned to talk — Salesforce and OpenAI's ChatGPTforce",
    excerpt:
      "On December 2, Salesforce and OpenAI launched ChatGPTforce: your CRM inside ChatGPT, updated by voice, with AI agents that keep working between conversations. Here is what it means for a small business — and what to do before you buy into it.",
    date: "2026-12-04",
    // Reused cover until a dedicated one is uploaded via GitHub web UI
    // (push-files cannot carry binaries).
    image: "/images/blog/businesses-in-chatgpt.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(chatgptforceMd),
  },
  {
    slug: "half-of-small-business-ai-tasks-now-autonomous",
    title: "Half of small-business AI work now runs itself — the shift from chatbots to digital labour",
    excerpt:
      "A new report from Hatz AI, published December 3, 2026, finds about half of all AI tasks in small businesses now run autonomously — answering calls, booking appointments, entering orders — with no human in the loop. Here is what that shift means for your business, and the one risk nobody should ignore.",
    date: "2026-12-04",
    // Reused cover until a dedicated one is uploaded via GitHub web UI
    // (push-files cannot carry binaries).
    image: "/images/blog/two-thirds-of-small-businesses-now-use-ai.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(autonomousMd),
  },
  {
    slug: "school-management-system-pakistan-parent-dashboard",
    title: "School management system in Pakistan: QR attendance, WhatsApp fee slips and a parent dashboard with no app",
    excerpt:
      "Paper registers, fee chasing and result-day queues eat a principal's week. Here is what a modern school management system in Pakistan actually does — QR-card gate attendance, fee slips on WhatsApp, and a parent dashboard with daily diary and leave applications. Parents install no app.",
    date: "2026-12-07",
    // Reused school cover until a dedicated one is uploaded via GitHub web UI
    // (push-files cannot carry binaries).
    image: "/images/blog/smart-school-website-admissions-automation.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(schoolParentMd),
  },
  {
    slug: "always-on-ai-agent-small-business-lead-follow-up",
    title: "Always-on AI agent for small business: automate lead follow-up before it goes cold",
    excerpt:
      "On December 2, 2026, OpenAI brought its Dots always-on agent to ChatGPT Plus. Here is what an agent that keeps working after you close the app means for a small business that keeps losing leads to slow follow-up.",
    date: "2026-12-07",
    // Reused cover until a dedicated one is uploaded via GitHub web UI
    // (push-files cannot carry binaries).
    image: "/images/blog/two-thirds-of-small-businesses-now-use-ai.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(alwaysOnMd),
  },
  {
    slug: "ai-receptionist-for-dental-clinic",
    title: "AI receptionist for dental clinic: stop losing new patients to missed calls",
    excerpt:
      "An AI receptionist for dental clinic practices answers every patient call, books check-ups and cleanings, flags urgent toothache calls, and hands clinical questions to your team — even after hours.",
    date: "2026-12-08",
    // Reused cover until a dedicated one is uploaded via GitHub web UI
    // (push-files cannot carry binaries).
    image: "/images/blog/ai-voice-receptionist.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(dentalReceptionistMd),
  },
  {
    slug: "ai-receptionist-for-hvac-plumbing-companies",
    title: "AI receptionist for HVAC and plumbing companies: stop losing jobs to missed calls",
    excerpt:
      "An AI receptionist for HVAC and plumbing companies answers overflow and after-hours calls, books the job, texts back missed callers, and escalates real emergencies to your on-call tech.",
    date: "2026-12-09",
    // Reused cover until a dedicated one is uploaded via GitHub web UI
    // (push-files cannot carry binaries).
    image: "/images/blog/ai-voice-receptionist.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(hvacPlumbingMd),
  },
  {
    slug: "ai-receptionist-for-salons",
    title: "AI receptionist for salons: automate appointment booking without leaving the chair",
    excerpt:
      "An AI receptionist for salons answers calls and messages while your stylists work, books the right service with the right stylist, and sends reminders that cut no-shows.",
    date: "2026-12-10",
    image: "/images/blog/ai-voice-receptionist.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(salonReceptionistMd),
  },
  {
    slug: "automate-google-review-replies",
    title: "Automate Google review replies with AI — without sounding like a robot",
    excerpt:
      "Learn how to automate Google review replies with AI: fast, personal responses to happy customers, human approval for complaints, and no generic templates.",
    date: "2026-12-11",
    // Reused cover until a dedicated one is uploaded via GitHub web UI
    // (push-files cannot carry binaries).
    image: "/images/blog/ai-voice-receptionist.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(googleReviewRepliesMd),
  },
  {
    slug: "missed-call-text-back-for-small-business",
    title: "Missed call text back for small business: turn unanswered calls into bookings",
    excerpt:
      "Missed call text back for small business sends an automatic text within seconds of an unanswered call, so the caller books with you instead of calling the next business on the list.",
    date: "2026-12-12",
    image: "/images/blog/ai-voice-receptionist.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(missedCallTextBackMd),
  },
  {
    slug: "ai-appointment-reminders-for-small-business",
    title: "AI appointment reminders for small business: cut no-shows without chasing clients",
    excerpt:
      "AI appointment reminders for small business confirm bookings, handle reschedule replies, and refill cancelled slots automatically — so an empty chair stops being lost revenue.",
    date: "2026-12-13",
    image: "/images/blog/ai-voice-receptionist.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(appointmentRemindersMd),
  },
  {
    slug: "ai-agent-setup-for-small-business",
    title: "AI agent setup for small business: half of owners have one, most can't set it up",
    excerpt:
      "AI agent setup for small business is now the bottleneck: half of owners already use an agent, but most say setup takes more skill than they have in-house. Here is how to get one job working properly.",
    date: "2026-12-15",
    image: "/images/blog/ai-voice-receptionist.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(agentSetupMd),
  },
  {
    slug: "ai-phone-answering-for-restaurants",
    title: "AI phone answering for restaurants: stop losing Friday-night calls",
    excerpt:
      "AI phone answering for restaurants picks up when your team cannot, takes reservations and takeout orders into your real systems, and hands tricky calls to staff.",
    date: "2026-12-19",
    image: "/images/blog/ai-voice-receptionist.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(restaurantPhoneMd),
  },
  {
    slug: "ai-receptionist-for-auto-repair-shops",
    title: "AI receptionist for auto repair shops: book the bay before the caller tries the next shop",
    excerpt:
      "An AI receptionist for auto repair shops answers overflow and after-hours calls, captures vehicle and concern details, books real open slots, and never diagnoses a car over the phone.",
    date: "2026-12-22",
    image: "/images/blog/ai-voice-receptionist.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(autoRepairMd),
  },
  {
    slug: "3d-walkthrough-website-for-listings",
    title: "3D walkthrough websites: buyers walk through your listing before they call",
    excerpt:
      "People built 473 games and 3D worlds with GPT-6.3 Astra in ten days. The same browser 3D can let buyers walk through a listing, restaurant or clinic before they call.",
    date: "2026-12-24",
    image: "/images/blog/ai-voice-receptionist.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(walkthrough3dMd),
  },
  {
    slug: "ai-receptionist-for-gyms",
    title: "AI receptionist for gyms: book January trials while your coaches are on the floor",
    excerpt:
      "An AI receptionist for gyms answers membership and class calls, books tours and trial sessions into your real schedule, and follows up with leads who go quiet — so January enquiries do not die at an empty front desk.",
    date: "2026-12-25",
    updated: "2026-12-25",
    category: "AI Receptionist",
    answer:
      "Yes — if January trials are leaking to voicemail. An AI receptionist for gyms answers membership and class calls, books tours and trials into your real schedule, and follows up with quiet leads. It never handles cancellations, billing disputes or medical questions; those go to your team.",
    image: "/images/blog/ai-voice-receptionist.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(gymReceptionistMd),
  },
  {
    slug: "ai-search-optimization-for-dentists-get-recommended-by-chatgpt",
    title:
      "AI search optimization for dentists: how to get your dental practice recommended by ChatGPT",
    excerpt:
      "AI search optimization for dentists makes your practice easy for ChatGPT and Google AI to verify and name — here is what to fix first, without anyone guaranteeing a mention.",
    date: "2026-12-29",
    updated: "2026-12-29",
    category: "AI SEO",
    answer:
      "Make your practice easy for AI tools to verify: complete Google Business Profile, consistent name/address/phone everywhere, one clear page per treatment, insurance and hours in readable text, and steady genuine reviews. No one can guarantee ChatGPT will recommend you.",
    image: "/images/blog/businesses-in-chatgpt.webp",
    imageWidth: 2048,
    imageHeight: 1152,
    content: stripFrontmatter(dentistAiSearchMd),
  },
];

export const getPost = (slug: string) => blogPosts.find((p) => p.slug === slug);
