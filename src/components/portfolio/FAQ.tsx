import { motion } from "framer-motion";
import { memo } from "react";

export const faqs = [
  {
    q: "What is Xavan Solutions?",
    a: "Xavan Solutions is a growing AI agency based in Lahore, Pakistan, founded and led by Adil Tariq. Our team builds AI systems for distinguished businesses — built on secure cloud, measured by data — serving the USA, Canada, Australia and worldwide (remote).",
  },
  {
    q: "What services does Xavan Solutions offer?",
    a: "Our core services are AI voice receptionists and chat agents, business websites, and business automation. Around that core we also deliver local and AI SEO, Flutter mobile apps, integrations and UGC video ads.",
  },
  {
    q: "Who will work on my project?",
    a: "An agency team, not a lone freelancer. Xavan Solutions is founded and led by Adil Tariq, and our team works across design, build, automation and support, so your project has cover from first demo to launch and beyond.",
  },
  {
    q: "What is a RAG chatbot and how can it help my business?",
    a: "A RAG (Retrieval-Augmented Generation) chatbot combines a large language model with your private knowledge base, so it answers customer or employee questions using your own documents — accurately, grounded in what your business actually says. It provides 24/7 instant answers and takes pressure off your team.",
  },
  {
    q: "How can AI automation help my business?",
    a: "AI automation removes repetitive manual work — lead capture, data entry, email replies, content generation, reporting — so your team can focus on growth.",
  },
  {
    q: "How do we start working together?",
    a: "Tap \u201cStart in 20 seconds\u201d on any page — 4 quick questions (what your clinic needs, one detail about it, its size, then where to reply), or message us on WhatsApp. You'll get a free demo and a custom quote within 2 days.",
  },
  {
    q: "Which languages does the website support?",
    a: "The website auto-detects your language and supports English, Urdu, Arabic, Hindi, Spanish, French, German, Chinese, Portuguese, and Russian — with a manual language switcher in the navigation.",
  },
  {
    q: "Do you work with clients outside Pakistan?",
    a: "Yes. We're based in Lahore, Pakistan, and serve distinguished businesses in the USA, Canada, Australia, Dubai and worldwide — fully remote across time zones.",
  },
  {
    q: "Can you build an AI voice agent or WhatsApp chatbot for my business?",
    a: "Yes. AI voice agents and chatbots are core services: voice assistants answer calls, handle common questions and qualify leads, and chatbots work across your website and WhatsApp, 24/7.",
  },
  {
    q: "What technologies does Xavan Solutions use?",
    a: "Python, LangChain, LangGraph, FastAPI, MCP, Groq, Qdrant and Flutter/Dart, among others — the stack behind our RAG chatbots, AI agents, automation and mobile apps.",
  },
  {
    q: "What projects has Xavan Solutions built?",
    a: "17 projects are shown on the site, including XavenTech, a school management system with QR-card attendance, AdilGPT, an AI skin specialist, an AI customer support agent, and websites for SOLSTICE ESTATES, EverShine, Azeem Inspiration Institute, NICE Fast Food & Broast, Aurelle Restaurant and Marbrook Estates.",
  },
  {
    q: "How can I contact Xavan Solutions?",
    a: "Email adil@xavansolutions.com, WhatsApp 0370 6710778, or use the contact form on this page — you get an instant confirmation and our team is notified immediately.",
  },
  {
    q: "What is AdilGPT?",
    a: "AdilGPT is a production-ready AI assistant built with FastAPI, LangGraph, LangChain, Gemini, Groq and Mistral AI, with RAG, JWT authentication, long-term memory and streaming responses.",
  },
  {
    q: "Do you build websites for schools?",
    a: "Yes. We build school websites with online admission forms, WhatsApp confirmations, fee reminders, results and one-click notices. Our pilot project is the Azeem Inspiration Institute website in Lahore.",
  },
  {
    q: "How much does a business website cost?",
    a: "Business websites are $1,200 for a 5-page site, $2,500 for 10 pages with booking, $4,500 custom or store. Every project starts with a free demo and a custom quote within 2 days — no obligation.",
  },
  {
    q: "Do you build mobile apps?",
    a: "Yes. We build Flutter apps for Android and iOS from a single codebase — so your customers get one fast, native-feel app on both stores, connected to your website, chatbot and automation. Every project starts with a free demo and a custom quote within 2 days.",
  },
  {
    q: "How much does an AI receptionist cost per month?",
    a: "It depends on call volume and what it must do — answer only, or book appointments and qualify leads too. See instant pricing on this site for a starting figure, then we confirm the final price on a free 15-minute call. Every project starts with a free demo.",
  },
  {
    q: "Can an AI receptionist book appointments into my calendar?",
    a: "Yes. The AI receptionist answers every call, checks your availability, books the appointment, and logs the enquiry — and hands over to a human the moment a caller needs one, so you never miss a customer call.",
  },
  {
    q: "How much does business automation cost?",
    a: "Automation is priced by scope — one follow-up flow costs less than connecting bookings, CRM and invoicing end to end. See instant pricing on this site for a starting figure; the final price is confirmed on a free 15-minute call, after a free demo.",
  },
  {
    q: "What should a growing business automate first?",
    a: "Start with the work that repeats: lead follow-ups, appointment booking and reminders, answering the same customer questions, and moving enquiries into your records. Those four usually pay for themselves first.",
  },
  {
    q: "How do I add an AI chatbot to my business website?",
    a: "We train the chatbot on your own prices, policies and FAQs, then add it to your website and WhatsApp so it answers customers 24/7 and captures leads while you sleep. You see a free demo on your own business information before you commit.",
  },
  {
    q: "What can an AI agent actually do for your business?",
    a: "Answer customers, book appointments, follow up leads until they book, and update your records — the repetitive jobs that eat an owner's week. A custom AI agent is built around your business, not a generic script.",
  },
  {
    q: "How do I get my business recommended by ChatGPT?",
    a: "AI answers pull from clear, answer-first content, structured data (schema), consistent business details and mentions on other sites. We set all of that up — but nobody can guarantee a spot in ChatGPT or Google's AI answers, and anyone who promises one is guessing.",
  },
  {
    q: "What should a business website include to get enquiries?",
    a: "A booking or contact button on every page, clear services with prices, reviews, fast mobile loading, and WhatsApp enquiries. A website that gets enquiries is built around the next step, not just looking good.",
  },
  {
    q: "How much does Flutter app development cost?",
    a: "It depends on scope — a booking app costs less than a full store with payments. Flutter builds Android and iOS from one codebase, which keeps cost down. See instant pricing on this site, then we confirm the final price on a free 15-minute call.",
  },
  {
    q: "Do I need a new phone number for an AI receptionist?",
    a: "Usually not. Most businesses keep their existing number and forward unanswered or after-hours calls to the AI receptionist, so customers dial the number they already know. If you prefer, a separate number can be set up for tracking.",
  },
  {
    q: "Does an AI receptionist sound robotic, and will it replace my team?",
    a: "Modern voice agents sound natural and follow your booking rules, hours and tone; anything unusual is handed to a human. It does not replace your team — it covers missed and after-hours calls so your team handles the customers in front of them.",
  },
  {
    q: "How do I get my business on ChatGPT?",
    a: "ChatGPT and Google's AI answers pull from clear, answer-first pages, structured data, consistent business details and mentions on other sites. We set that up for your business, but nobody can guarantee a spot in AI answers.",
  },
  {
    q: "Will an AI chatbot work on my existing website?",
    a: "Yes. The chatbot is added to your existing website \u2014 no rebuild needed. It is trained on your own prices, policies and FAQs, answers customers 24/7, captures leads, and hands over to a human when a question needs one. You see a free demo on your own business information before you commit.",
  },
  {
    q: "How long does it take to set up an AI agent for my business?",
    a: "It depends on scope: a chatbot trained on your FAQs is faster than a voice receptionist connected to your calendar and records. Every project starts with a free demo, and the setup timeline is confirmed with your custom quote within 2 days \u2014 see instant pricing at /quote to start.",
  },
  {
    q: "Can AI answer my WhatsApp messages automatically?",
    a: "Yes. A WhatsApp AI agent replies instantly to customer messages, answers common questions from your own prices and policies, takes bookings and follows up leads \u2014 and hands over to you the moment a customer needs a human. Every project starts with a free demo.",
  },
  {
    q: "Are Facebook ads worth it for your business?",
    a: "They can be — when the campaign is built for leads and every lead is followed up instantly. Boosted posts bring likes; campaigns with fast follow-up bring customers. We measure on leads and sales, not clicks.",
  },
];

const FAQ = memo(() => (
  <section id="faq" className="section-padding relative">
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12 sm:mb-16"
      >
        <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-secondary mb-3 font-body">FAQ</p>
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-heading font-bold text-foreground mb-4">Questions, answered simply</h2>
        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto px-2">Price, timeline, your existing tools, and what happens if the demo does not fit — answered plainly.</p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
        {faqs.map((f, i) => (
          <motion.div
            key={f.q}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: (i % 2) * 0.08 }}
            className="glass-card-hover p-6 sm:p-8 relative overflow-hidden"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-secondary/45 to-transparent" />
            <h3 className="font-heading font-semibold text-base sm:text-lg text-foreground mb-2">{f.q}</h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{f.a}</p>
          </motion.div>
        ))}
      </div>
      <p className="text-center mt-10 text-sm text-muted-foreground">
        Still unsure?{" "}
        <a href="/demo" target="_blank" rel="noopener noreferrer" data-cta="see-sample" className="font-heading font-semibold text-secondary hover:underline underline-offset-4">
          See a sample
        </a>{" "}
        or{" "}
        <a href="#contact" data-cta="book-consultation" className="font-heading font-semibold text-secondary hover:underline underline-offset-4">
          book a private consultation
        </a>
      </p>
    </div>
  </section>
));

FAQ.displayName = "FAQ";
export default FAQ;
