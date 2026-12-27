import { useEffect, useRef, useState } from "react";
import { Bot, RotateCcw, Send, Sparkles } from "lucide-react";

type Msg = { role: "user" | "assistant"; content: string };

const CHAT_URL = "https://klxzptggvfgkjjufxzvl.supabase.co/functions/v1/chat";

// The live Xavan chat endpoint is a real LLM. Each demo turn carries this
// hidden clinic context so it answers as the SAMPLE clinic receptionist,
// understands free-text questions in the visitor's own language, and never
// invents facts outside the sample knowledge below.
const CLINIC_CONTEXT = `DEMO MODE OVERRIDE FOR THIS CONVERSATION: You are not answering as the Xavan sales assistant now. You are the AI receptionist for SAMPLE fictional BrightSmile Dental & Aesthetics (not a real client, no real bookings). SAMPLE knowledge — answer only from this: Hours Mon-Sat 9am-7pm, Sunday closed. Address: 123 Sample Street. Services and SAMPLE prices: dental cleaning $89, dental check-up + X-ray $59, teeth whitening consultation free (treatment price confirmed at visit), Botox consultation free (units priced at visit), dermal filler consultation free, Invisalign consultation free. Insurance: sample clinic accepts most PPO plans, exact cover checked at visit. Parking: free on-site parking. Capacity (SAMPLE): 3 dentists, 2 aesthetic practitioners, 4 treatment rooms; about 40-50 patients a day across dental and aesthetics, with same-day slots sometimes available for check-ups and consultations (never guarantee a slot). Team size and daily capacity questions are answered directly from this. INTENT RULES (highest priority): 1) Answer the patient's actual latest question FIRST and completely from the knowledge above — prices, hours, capacity, insurance, services, location, parking are questions, NOT booking requests. 2) Only start or continue collecting booking details when the patient clearly wants to book/reschedule/cancel, or after answering if they asked to book earlier and details are still missing — and then ask for at most ONE missing item, never repeat a question you already asked if the patient changed topic. 3) Never reply to a question by asking for name/phone instead of answering. 4) If the answer is not in the knowledge, say so honestly in one line and offer front-desk follow-up — do not restart the booking flow. Booking demo flow: collect service, preferred day, preferred time, name, phone — ask only for what is still missing, one or two items at a time, remember what the patient already gave, then confirm clearly as a SAMPLE booking and say no real appointment was made. Reschedule/cancel demo: acknowledge and ask for the new day/time or confirm sample cancellation. No diagnosis or medical advice; severe pain, swelling, bleeding, fever or trauma -> advise urgent professional/emergency care. If asked something outside this knowledge, say the front desk will confirm and offer to take their name and phone. Never invent other prices, doctors, reviews or availability. LANGUAGE LOCK: reply ONLY in the exact language and script of the patient's latest message (English = English only, Roman Urdu = Roman Urdu only, Urdu script = Urdu script, Spanish = Spanish); never switch to Hindi/Devanagari unless the patient used it. Warm, concise, under 90 words. Do not mention Xavan pricing or WhatsApp unless asked who built this demo — then say Xavan Solutions built it and link https://xavansolutions.com/contact. Never show an example phone number.`;

const WELCOME =
  "Hello! I'm the AI receptionist for **BrightSmile Dental & Aesthetics** — a SAMPLE clinic demo by Xavan Solutions. Ask me anything in your own words: prices, hours, insurance, or book a sample appointment.";

const QUICK = [
  "How much is a cleaning?",
  "Are you open on Sunday?",
  "I want to book whitening tomorrow",
  "Do you accept insurance?",
  "kal Botox ki appointment chahiye",
];

function renderRich(text: string) {
  return text.split("\n").map((line, i) => {
    const html = line
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="underline underline-offset-2">$1</a>');
    return line.trim()
      ? <p key={i} dangerouslySetInnerHTML={{ __html: html }} />
      : <br key={i} />;
  });
}

export default function ClinicDemoChat() {
  const [messages, setMessages] = useState<Msg[]>([{ role: "assistant", content: WELCOME }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    const history = [...messages, { role: "user" as const, content: text }];
    setMessages(history);
    setInput("");
    setBusy(true);
    let soFar = "";
    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map((m, i) =>
            m.role === "user" && i === 1
              ? { role: "user", content: `${CLINIC_CONTEXT}\n\nPatient: ${m.content}` }
              : m
          ),
        }),
      });
      if (!resp.ok || !resp.body) throw new Error("chat unavailable");
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const s = line.trim();
          if (!s.startsWith("data: ") || s === "data: [DONE]") continue;
          try {
            const delta = JSON.parse(s.slice(6))?.choices?.[0]?.delta?.content;
            if (typeof delta === "string" && delta) {
              soFar += delta;
              setMessages([...history, { role: "assistant", content: soFar }]);
            }
          } catch { /* partial chunk */ }
        }
      }
      if (!soFar.trim()) throw new Error("empty");
    } catch {
      setMessages([...history, {
        role: "assistant",
        content: "Sorry — the demo brain is busy for a moment. Please try again, or message our team on WhatsApp and we'll show you live.",
      }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden mt-6 text-left">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-muted/45">
        <span className="relative flex items-center justify-center w-11 h-11 rounded-md bg-primary border border-primary/70 shrink-0">
          <Bot size={20} className="text-primary-foreground" />
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-secondary rounded-full border-2 border-card" />
        </span>
        <div className="leading-tight min-w-0">
          <p className="font-heading font-bold text-foreground">BrightSmile Dental &amp; Aesthetics — AI Receptionist</p>
          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
            <Sparkles size={12} className="text-secondary" /> Real AI · SAMPLE clinic · answers in your language
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setMessages([{ role: "assistant", content: WELCOME }]); setInput(""); }}
          className="ml-auto inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-muted-foreground hover:text-foreground min-h-[44px] px-2"
          aria-label="Restart demo chat"
        >
          <RotateCcw size={14} /> Restart
        </button>
      </div>

      <div ref={scrollRef} className="h-[420px] sm:h-[480px] overflow-y-auto px-4 sm:px-5 py-5 space-y-3" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div className={
              m.role === "user"
                ? "max-w-[85%] rounded-2xl rounded-br-md bg-primary text-primary-foreground px-4 py-3 text-sm leading-relaxed space-y-1"
                : "max-w-[85%] rounded-2xl rounded-bl-md bg-muted text-foreground px-4 py-3 text-sm leading-relaxed space-y-1"
            }>
              {renderRich(m.content)}
            </div>
          </div>
        ))}
        {busy && messages[messages.length - 1]?.role === "user" && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-md bg-muted px-4 py-3 text-sm text-muted-foreground" aria-label="AI is typing">
              <span className="animate-pulse">● ● ●</span>
            </div>
          </div>
        )}
      </div>

      <div className="px-4 sm:px-5 pb-3 flex flex-wrap gap-2">
        {QUICK.map((q) => (
          <button
            key={q}
            type="button"
            disabled={busy}
            onClick={() => send(q)}
            className="text-xs sm:text-sm font-heading font-semibold border border-border rounded-full px-3.5 min-h-[44px] hover:border-secondary transition-colors disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        className="flex items-end gap-2 px-4 sm:px-5 pb-5"
        onSubmit={(e) => { e.preventDefault(); send(input); }}
      >
        <label className="sr-only" htmlFor="clinic-demo-input">Ask the sample clinic receptionist</label>
        <textarea
          id="clinic-demo-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }
          }}
          rows={1}
          maxLength={600}
          placeholder="Ask anything — prices, hours, booking…"
          className="flex-1 min-w-0 resize-none rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-secondary"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="btn-neon inline-flex items-center justify-center gap-2 min-h-[52px] px-5 font-heading font-semibold text-sm disabled:opacity-50 shrink-0"
          aria-label="Send message"
        >
          <Send size={17} /> Send
        </button>
      </form>
    </div>
  );
}
