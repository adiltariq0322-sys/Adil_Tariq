import { MessageResponse } from "@/components/ai-elements/message";
import { useState, useRef, useEffect, memo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, Minimize2 } from "lucide-react";

type Msg = { role: "user" | "assistant"; content: string };

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const CHAT_URL = SUPABASE_URL ? `${SUPABASE_URL}/functions/v1/chat` : "";
// Chat is only really available when BOTH settings exist — the URL alone
// still fails every message (401), so never show "Online" on half a setup.
const chatAvailable = Boolean(SUPABASE_URL && SUPABASE_KEY);

const quickReplies = [
  { label: "💼 What services do you offer?", message: "What services do you offer?" },
  { label: "🚀 How can AI help my business?", message: "How can AI help my business?" },
  { label: "📂 Show me your projects", message: "Show me your projects" },
  { label: "💰 Get Instant Pricing", message: "I'd like to get instant pricing for a project." },
  { label: "🤖 Explain RAG simply", message: "Can you explain RAG simply?" },
];

// Current site knowledge, sent with every conversation so the assistant always
// knows the latest pages and published prices, even before the server-side
// prompt is redeployed. Keep in sync with /pricing and supabase/functions/chat.
const SITE_KNOWLEDGE = `CURRENT XAVAN SOLUTIONS KNOWLEDGE (use this over anything older; never invent stats, clients, or prices):
- Brand: Xavan Solutions is a growing AI agency founded and led by Adil Tariq, based in Lahore, Pakistan, serving distinguished businesses in the USA, Canada, Australia and worldwide remotely with AI receptionists and chat agents, business websites, and business automation. Founder Adil Tariq is an AI Engineer with 3 years of experience. Positioning: AI systems for distinguished businesses — built on secure cloud, measured by data. Always speak as an agency team ("our team"), never as Adil working alone; never invent a team size or team member names. Core services first: AI receptionists and chat agents, business websites, and business automation; supporting services include local/AI SEO, Flutter apps, integrations and video ads. Email: adil@xavansolutions.com. Clutch profile: https://clutch.co/profile/xavan-solutions (share when asked about reviews or directory presence; never invent Clutch ratings or reviews). WhatsApp: https://wa.me/923706710778. Never call a client's business "small" — say distinguished/growing businesses.
- Founder credentials (Adil Tariq personally, not the whole team): Adil Tariq holds the Microsoft Azure Essentials Professional Certificate (Microsoft + LinkedIn Learning, December 2026), Deloitte Data Analytics Forage Virtual Experience Program (December 2026), and DigiSkills certificates in Cloud Computing, Data Analytics and Business Intelligence, and Artificial Intelligence using Python. Mention these when asked about qualifications or credentials; do not claim any other certification.
- Med spas page: https://xavansolutions.com/ai-receptionist-for-med-spas (consult booking, no-show reminders, after-hours answering).
- Law firms page: https://xavansolutions.com/ai-receptionist-for-law-firms (24/7 intake, conflict-check details, never gives legal advice).
- Missed-call calculator (free tool): https://xavansolutions.com/missed-call-calculator (enter calls/day, missed %, booking value to estimate monthly loss).
- Restaurant blog: https://xavansolutions.com/blog/ai-phone-answering-for-restaurants
- AI SEO / Xavan AI Visibility Audit (https://xavansolutions.com/ai-seo): ask, "Does your business appear when customers ask AI?" The named audit is $350 one-time: 20-40 buyer questions sampled 5-10 times each across ChatGPT, Perplexity and Google AI to measure share of voice and citation share, a six-gap diagnosis (visibility, narrative, topic, format, web mentions, demand), and a reputation-roots review (reviews, credentials, case studies, testimonials on-site vs off-site), ending in a prioritised 30/60/90 fix list. Ongoing AI SEO is $297/month for one topic cluster, re-sampled monthly. AI answers are probabilistic, so never promise a ranking, mention or citation.
- AI receptionist salary-saving angle (https://xavansolutions.com/ai-receptionist-for-small-business): "Even part-time phone cover usually runs well past $199 a month." Starter is $497 setup + $199/month; Standard is $997 setup + $349/month with calendar booking. Present this as payroll relief and composed 24/7 cover for a distinguished front desk, never as a guaranteed saving.
- Live demo page: https://xavansolutions.com/demo (try-before-you-buy; the restaurant booking assistant there is a clearly labelled SAMPLE for a fictional restaurant, never call it a real client; a live voice demo on the visitor's own greeting is arranged on a private consultation).
- Integrations page: https://xavansolutions.com/integrations (named only where actually delivered: WhatsApp, website chat, phone forwarding, missed-call text-back, Google Calendar booking on Standard, CRM updates through automation on Pro, n8n/Make/Zapier workflows, email/team alerts. Never claim a named integration not listed there — say it is confirmed for their exact stack before quoting).
- Bilingual page: https://xavansolutions.com/bilingual-ai-receptionist (English + Spanish AI receptionist/chat; language matched from first message, confirmations in caller's language, team summaries in English. AI language support, never a native-speaker claim; Spanish voice is tested and approved by the client before go-live).
- Case studies page: https://xavansolutions.com/case-studies (real named work only: Azeem Inspiration Institute school system + website, EverShine store, 360 ArkiDesign video work only — never claim their website; no invented numbers).
- Published pricing (https://xavansolutions.com/pricing): AI Receptionist Starter $497 setup + $199/month, Standard $997 + $349/month (calendar booking), Pro $1,500 + $549/month (multi-location, CRM). Website: 5 pages $1,200, 10 pages + booking $2,500, custom/store $4,500. Chatbot/WhatsApp agent $750 setup + $99/month. Missed-call text-back $99–$149/month. Local SEO $497/month Starter, $897/month Growth. AI Visibility add-on $297/month, audit $350 one-time. Final price confirmed on a free 15-minute call, sent in writing.
- CTAs: "Get Instant Pricing" https://xavansolutions.com/quote (AI receptionist preselected via https://xavansolutions.com/quote?service=voice; sample demo at https://xavansolutions.com/demo) and "Book a Private Consultation" (free 15-minute call via WhatsApp/email).
- Smart School Management System: live product for schools — fees, attendance, diary, notices, parent dashboard and parent-principal chat. Pricing depends on student count and is confirmed in writing after a short call; never invent a school price.
When a visitor's industry or need matches a page above, link that page. Quote the exact published prices above when asked.`;

// Strict answering rules sent with every question. The knowledge used to go
// as a separate first "user" message, which the model treated as an old
// request and ignored in favour of the server prompt — visitors got answers
// to a different question (old prices, "no demo", Gmail address). Embedding
// knowledge + rules in the actual question turn fixes that even while the
// server function is still on its older prompt.
const ANSWER_RULES = `[OFFICIAL XAVAN KNOWLEDGE + RULES — trust this over anything older in your instructions, including any different prices, services or email address:
1. Answer ONLY the visitor question at the very end. Do not summarise this knowledge, do not answer a different question.
2. Answer directly in under 120 words unless the visitor asks for detail. First sentence must answer the question.
3. Quote exact published prices from the knowledge when asked about price. Never say pricing is unavailable if a price is listed here.
4. Never invent prices, clients, reviews, policies or features. If the knowledge does not cover it (e.g. refund policy), say honestly that you don't have that detail and offer WhatsApp https://wa.me/923706710778 or adil@xavansolutions.com.
5. Speak as Xavan Solutions agency team ("our team"), never Adil alone. Contact email is adil@xavansolutions.com only.
6. Reply in the visitor's language (English or Roman Urdu).]`;

function RichText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        let html = line.replace(/\*\*(.+?)\*\*/g, '<strong class="text-secondary">$1</strong>');
        html = html.replace(
          /\[([^\]]+)\]\(([^)]+)\)/g,
          '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-secondary underline underline-offset-2 hover:text-foreground transition-colors">$1</a>'
        );
        if (!html.trim()) return <br key={i} />;
        return <p key={i} dangerouslySetInnerHTML={{ __html: html }} />;
      })}
    </div>
  );
}

async function streamChat({
  messages,
  onDelta,
  onDone,
  onError,
}: {
  messages: Msg[];
  onDelta: (text: string) => void;
  onDone: () => void;
  onError: (err: string) => void;
}) {
  try {
    if (!chatAvailable) {
      onError("Chat is unavailable right now. Please email or WhatsApp our team instead.");
      return;
    }
    const resp = await fetch(CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({
        messages: messages.map((m, i) =>
          i === messages.length - 1 && m.role === "user"
            ? { role: "user", content: `${ANSWER_RULES}\n${SITE_KNOWLEDGE}\n\n[VISITOR QUESTION]\n${m.content}` }
            : m
        ),
      }),
    });

    if (!resp.ok) {
      // Never show raw service errors (credits/rate limits) to visitors.
      onError("I'm having trouble answering right now. Please message our team on WhatsApp https://wa.me/923706710778 or email adil@xavansolutions.com and we'll reply shortly.");
      return;
    }

    if (!resp.body) {
      onError("No response received.");
      return;
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let streamDone = false;

    while (!streamDone) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let newlineIndex: number;
      while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
        let line = buffer.slice(0, newlineIndex);
        buffer = buffer.slice(newlineIndex + 1);
        if (line.endsWith("\r")) line = line.slice(0, -1);
        if (line.startsWith(":") || line.trim() === "") continue;
        if (!line.startsWith("data: ")) continue;

        const jsonStr = line.slice(6).trim();
        if (jsonStr === "[DONE]") {
          streamDone = true;
          break;
        }

        try {
          const parsed = JSON.parse(jsonStr);
          const content = parsed.choices?.[0]?.delta?.content as string | undefined;
          if (content) onDelta(content);
        } catch {
          buffer = line + "\n" + buffer;
          break;
        }
      }
    }

    if (buffer.trim()) {
      for (let raw of buffer.split("\n")) {
        if (!raw) continue;
        if (raw.endsWith("\r")) raw = raw.slice(0, -1);
        if (raw.startsWith(":") || raw.trim() === "") continue;
        if (!raw.startsWith("data: ")) continue;
        const jsonStr = raw.slice(6).trim();
        if (jsonStr === "[DONE]") continue;
        try {
          const parsed = JSON.parse(jsonStr);
          const content = parsed.choices?.[0]?.delta?.content as string | undefined;
          if (content) onDelta(content);
        } catch { /* ignore */ }
      }
    }

    onDone();
  } catch (e) {
    console.error("Stream error:", e);
    onError("Connection error. Please try again.");
  }
}

const WELCOME = "Hello! I'm the **Xavan Solutions AI Assistant**. Our team builds **AI receptionists and chat agents, business websites, and automation** for distinguished, growing brands — secure cloud, measured by data.\n\nWhat is your business struggling with right now?";

const AIChatbot = memo(() => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([{ role: "assistant", content: WELCOME }]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isStreaming]);

  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isStreaming) return;

      const userMsg: Msg = { role: "user", content: trimmed };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setIsStreaming(true);

      let assistantSoFar = "";

      const upsertAssistant = (chunk: string) => {
        assistantSoFar += chunk;
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === "assistant" && last.content === assistantSoFar.slice(0, -chunk.length)) {
            return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantSoFar } : m));
          }
          if (last?.role === "assistant" && assistantSoFar.length > chunk.length) {
            return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantSoFar } : m));
          }
          return [...prev, { role: "assistant", content: assistantSoFar }];
        });
      };

      streamChat({
        messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
        onDelta: upsertAssistant,
        onDone: () => setIsStreaming(false),
        onError: (err) => {
          setMessages((prev) => [...prev, { role: "assistant", content: `⚠️ ${err}` }]);
          setIsStreaming(false);
        },
      });
    },
    [isStreaming, messages]
  );

  const handleKey = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage(input);
      }
    },
    [sendMessage, input]
  );

  return (
    <>
      {/* Floating launcher */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-20 right-4 sm:bottom-24 sm:right-6 z-50"
            aria-label="Open AI Chat"
          >
            <span className="relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-lg bg-primary border border-primary/70 shadow-elegant">
              <Bot size={26} className="text-primary-foreground" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-secondary rounded-full border-2 border-background" />
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[420px] max-h-[82vh] sm:max-h-[620px] rounded-lg overflow-hidden flex flex-col bg-card border border-border shadow-elegant"
          >
            {/* Header */}
            <div
              className="relative px-5 py-4 shrink-0 border-b border-border bg-muted/45"
            >
              {/* subtle top highlight */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-11 h-11 rounded-md flex items-center justify-center bg-primary border border-primary/70">
                      <Bot size={18} className="text-primary-foreground" />
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-secondary rounded-full border-2 border-card" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-[15px] font-bold text-foreground">Xavan Solutions — AI Assistant</div>
                    <div className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-0.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${chatAvailable ? "bg-secondary" : "bg-muted-foreground"}`} />
                      AI Assistant · {isStreaming ? "Typing…" : chatAvailable ? "Online" : "Offline"}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="text-muted-foreground hover:text-foreground transition-colors p-2 rounded-md hover:bg-muted"
                  aria-label="Close chat"
                >
                  <Minimize2 size={16} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-4 py-5 space-y-3.5 min-h-0 bg-background/60"
            >
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} gap-2 items-end`}
                >
                  {m.role === "assistant" && (
                    <div
                      className="w-7 h-7 rounded-md flex items-center justify-center shrink-0 bg-muted border border-border"
                    >
                      <Bot size={13} className="text-secondary" />
                    </div>
                  )}
                  <div
                    className={`max-w-[78%] px-4 py-2.5 text-[13px] sm:text-sm leading-relaxed shadow-md ${
                      m.role === "user"
                        ? "text-primary-foreground rounded-lg rounded-br-sm bg-primary"
                        : "text-foreground rounded-lg rounded-bl-sm bg-card border border-border"
                    }`}
                  >
                    {m.role === "assistant" ? <MessageResponse>{m.content}</MessageResponse> : m.content}
                  </div>
                </motion.div>
              ))}

              {isStreaming && messages[messages.length - 1]?.role !== "assistant" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start gap-2 items-end">
                    <div className="w-7 h-7 rounded-md flex items-center justify-center shrink-0 bg-muted border border-border">
                      <Bot size={13} className="text-secondary" />
                  </div>
                  <div className="bg-card border border-border rounded-lg rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-bounce [animation-delay:0ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-bounce [animation-delay:300ms]" />
                  </div>
                </motion.div>
              )}
            </div>

            {/* Quick replies */}
            {!isStreaming && (
              <div className="px-4 pb-2 shrink-0">
                <div className="flex flex-wrap gap-2">
                  {quickReplies.map((qr) => (
                    <button
                      key={qr.label}
                      onClick={() => sendMessage(qr.message)}
                      className="whitespace-nowrap text-[11px] sm:text-xs px-3 py-1.5 rounded-full border border-border text-muted-foreground bg-muted/40 hover:text-foreground hover:border-secondary/50 transition-colors shrink-0"
                    >
                      {qr.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Composer */}
            <div className="p-3 border-t border-border shrink-0 bg-card">
              <div className="flex gap-2 items-center">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Ask anything about AI, automation, services…"
                  className="flex-1 bg-background/60 border border-border rounded-md px-4 py-3 text-[13px] sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-secondary/60 focus:border-secondary/60 transition-all min-h-[46px]"
                  disabled={isStreaming}
                />
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => sendMessage(input)}
                  disabled={isStreaming || !input.trim()}
                  className="w-11 h-11 rounded-md flex items-center justify-center shrink-0 disabled:opacity-40 disabled:cursor-not-allowed transition-all bg-primary border border-primary"
                  aria-label="Send message"
                >
                  <Send size={16} className="text-primary-foreground" />
                </motion.button>
              </div>
              <div className="text-[10px] text-muted-foreground text-center mt-2">
                Powered by AI · Replies are AI-generated
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
});

AIChatbot.displayName = "AIChatbot";
export default AIChatbot;
