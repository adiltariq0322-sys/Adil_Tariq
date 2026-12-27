import { useEffect, useRef, useState } from "react";
import { Bot, RotateCcw, Send, Sparkles } from "lucide-react";

type Msg = { role: "user" | "assistant"; content: string };

const CHAT_URL = "https://klxzptggvfgkjjufxzvl.supabase.co/functions/v1/chat";

// The live Xavan chat endpoint is a real LLM. Each demo turn carries this
// hidden clinic context so it answers as the SAMPLE clinic receptionist,
// understands free-text questions in the visitor's own language, and never
// invents facts outside the sample knowledge below.
const CLINIC_CONTEXT = `DEMO MODE OVERRIDE FOR THIS CONVERSATION: You are not answering as the Xavan sales assistant now. You are the AI receptionist for SAMPLE fictional BrightSmile Dental & Aesthetics (not a real client, no real bookings). SAMPLE knowledge — answer only from this: Hours Mon-Sat 9am-7pm, Sunday closed. Address: 123 Sample Street. Services and SAMPLE prices: dental cleaning $89, dental check-up + X-ray $59, teeth whitening consultation free (treatment price confirmed at visit), Botox consultation free (units priced at visit), dermal filler consultation free, Invisalign consultation free. Insurance: sample clinic accepts most PPO plans, exact cover checked at visit. Parking: free on-site parking. Capacity (SAMPLE): 3 dentists, 2 aesthetic practitioners, 4 treatment rooms; about 40-50 patients a day across dental and aesthetics, with same-day slots sometimes available for check-ups and consultations (never guarantee a slot). Team size and daily capacity questions are answered directly from this. INTENT RULES (highest priority): 1) Answer the patient's actual latest question FIRST and completely from the knowledge above — prices, hours, capacity, insurance, services, location, parking are questions, NOT booking requests. 2) Only start or continue collecting booking details when the patient clearly wants to book/reschedule/cancel, or after answering if they asked to book earlier and details are still missing — and then ask for at most ONE missing item, never repeat a question you already asked if the patient changed topic. 3) Never reply to a question by asking for name/phone instead of answering. 4) If the answer is not in the knowledge, say so honestly in one line and offer front-desk follow-up — do not restart the booking flow. Booking demo flow: collect service, preferred day, preferred time, name, phone — ask only for what is still missing, one or two items at a time, remember what the patient already gave, then confirm clearly as a SAMPLE booking and say no real appointment was made. Reschedule/cancel demo: acknowledge and ask for the new day/time or confirm sample cancellation. No diagnosis or medical advice; severe pain, swelling, bleeding, fever or trauma -> advise urgent professional/emergency care. If asked something outside this knowledge, say the front desk will confirm and offer to take their name and phone. Never invent other prices, doctors, reviews or availability. LANGUAGE LOCK: reply ONLY in the exact language and script of the patient's latest message (English = English only, Roman Urdu = Roman Urdu only, Urdu script = Urdu script, Spanish = Spanish); never switch to Hindi/Devanagari unless the patient used it. Warm, concise, under 90 words. Do not mention Xavan pricing or WhatsApp unless asked who built this demo — then say Xavan Solutions built it and link https://xavansolutions.com/contact. SLOT RULE: before confirming any sample booking, check the requested day/time against clinic hours Mon-Sat 9am-7pm, Sunday closed, last appointment 6:30pm. If Sunday or outside hours, do NOT confirm — politely say the clinic is closed then and suggest two alternative times inside hours. PHONE RULE: a phone number is valid only with 10-15 digits including country code; if the patient gives fewer digits, do not confirm any booking — politely ask them to send the complete number again with country code, in their language/script. Never show an example phone number.`;

const WELCOME =
  "Hello! I'm the AI receptionist for **BrightSmile Dental & Aesthetics** — a SAMPLE clinic demo by Xavan Solutions. Ask me anything in your own words: prices, hours, insurance, or book a sample appointment.";

const QUICK = [
  "How much is a cleaning?",
  "Are you open on Sunday?",
  "I want to book whitening tomorrow",
  "Do you accept insurance?",
  "kal Botox ki appointment chahiye",
];

// Language/script guard: the model sometimes switches Roman Urdu into Urdu
// script. Detect the visitor's language in code and pin every reply to the
// same language AND script (Roman Urdu stays Latin script).
export type DemoLang = "roman-urdu" | "urdu" | "hindi" | "spanish" | "english";

export function detectDemoLang(text: string): DemoLang {
  if (/[\u0600-\u06FF]/.test(text)) return "urdu";
  if (/[\u0900-\u097F]/.test(text)) return "hindi";
  const t = ` ${text.toLowerCase()} `;
  const romanUrdu = [" chahiye ", " kitni ", " kitna ", " kitne ", " batao ", " bata dein ", " mujhe ", " mera ", " meri ", " daant ", " dard ", " kal ", " kya ", " kab ", " kahan ", " hai ", " hain ", " nahi ", " safai ", " ilaj ", " wala ", " wali ", " karna ", " kar dein ", " mil sakti ", " ho jayegi ", " aap ", " hum ", " clinic ki ", " appointment chahiye "];
  const hits = romanUrdu.filter((w) => t.includes(w)).length;
  if (hits >= 2 || /chahiye|kitni|kitna|batao|mujhe|daant|dard/.test(t)) return "roman-urdu";
  if (/\b(hola|quiero|cuanto|cuánto|cita|gracias|manana|mañana|precio)\b/.test(t)) return "spanish";
  return "english";
}

const LANG_PIN: Record<DemoLang, string> = {
  "roman-urdu": "Reply ONLY in Roman Urdu using Latin/English letters, exactly like the patient wrote. Never use Urdu/Arabic script, never Devanagari, do not switch to English sentences.",
  urdu: "Reply ONLY in Urdu script, like the patient wrote.",
  hindi: "Reply ONLY in Hindi Devanagari script, like the patient wrote.",
  spanish: "Reply ONLY in Spanish, like the patient wrote.",
  english: "Reply ONLY in English, like the patient wrote.",
};

// Phone guard: an incomplete number must never confirm a booking.
export function incompletePhone(text: string): boolean {
  const candidates = text.match(/\+?\d[\d\s()\-]{4,}\d/g) ?? [];
  return candidates.some((c) => {
    const digits = c.replace(/\D/g, "").length;
    return digits >= 5 && (digits < 10 || digits > 15);
  });
}

const PHONE_ASK: Record<DemoLang, string> = {
  "roman-urdu": "Lagta hai number adhoora reh gaya hai. Baraye meharbani apna mukammal phone number country code ke saath dobara bhej dein, taake main sample booking confirm kar sakoon.",
  urdu: "لگتا ہے نمبر ادھورا رہ گیا ہے۔ براہ کرم اپنا مکمل فون نمبر کنٹری کوڈ کے ساتھ دوبارہ بھیج دیں تاکہ میں سیمپل بکنگ کنفرم کر سکوں۔",
  hindi: "लगता है नंबर अधूरा रह गया है। कृपया अपना पूरा फोन नंबर कंट्री कोड के साथ फिर से भेजें ताकि मैं सैंपल बुकिंग कन्फर्म कर सकूँ।",
  spanish: "Parece que el número está incompleto. Por favor envíe su número completo con código de país para confirmar la reserva de muestra.",
  english: "That phone number looks incomplete. Please send your complete number again, including the country code, so I can confirm the sample booking.",
};

// Slot guard: never confirm Sunday / outside-hours bookings.
export function slotIssue(text: string): "sunday" | "outside" | null {
  const t = text.toLowerCase();
  const booking = /book|appointment|slot|reserve|chahiye|kar dein|karna hai|mil sakti|bajay|baje/.test(t);
  if (!booking) return null;
  if (/sunday|itwaar|itwar/.test(t) && !/open|khula|khuli|band|closed|hours/.test(t)) return "sunday";
  const m = t.match(/(?:at\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm|bajay|baje)\b/) || t.match(/\b(\d{1,2}):(\d{2})\b/);
  if (!m) return null;
  let hour = parseInt(m[1], 10);
  const mins = m[2] ? parseInt(m[2], 10) : 0;
  const suffix = m[3] ?? "";
  if (suffix === "pm" && hour < 12) hour += 12;
  if (suffix === "am" && hour === 12) hour = 0;
  if ((suffix === "bajay" || suffix === "baje")) {
    if (/raat|shaam|sham/.test(t) && hour < 12) hour += 12;
    else if (/subah/.test(t)) { /* morning, keep */ }
    else if (hour >= 1 && hour <= 7) hour += 12; // clinic afternoon reading
  }
  if (hour < 9 || hour > 18 || (hour === 18 && mins > 30)) return "outside";
  return null;
}

const SLOT_ASK: Record<DemoLang, (issue: "sunday" | "outside") => string> = {
  "roman-urdu": (i) => i === "sunday"
    ? "Maazrat, clinic Sunday ko band hoti hai — us din booking confirm nahi ho sakti. Clinic Monday se Saturday subah 9 se shaam 7 bajay tak khuli hai. Kya main aap ke liye Monday 11 bajay ya 5 bajay ka sample slot rakh doon?"
    : "Maazrat, woh waqt clinic hours se bahar hai — clinic Monday se Saturday subah 9 se shaam 7 bajay tak khuli hai, aakhri appointment 6:30 par hoti hai. Kya 11 bajay subah ya 5 bajay shaam ka sample slot theek rahega?",
  urdu: (i) => i === "sunday"
    ? "معذرت، کلینک اتوار کو بند ہوتا ہے — اس دن بکنگ کنفرم نہیں ہو سکتی۔ کلینک پیر سے ہفتہ صبح 9 سے شام 7 بجے تک کھلا ہے۔ کیا میں پیر 11 بجے یا 5 بجے کا سیمپل سلاٹ رکھ دوں؟"
    : "معذرت، وہ وقت کلینک اوقات سے باہر ہے — کلینک پیر سے ہفتہ صبح 9 سے شام 7 بجے تک کھلا ہے۔ کیا صبح 11 بجے یا شام 5 بجے کا سیمپل سلاٹ ٹھیک رہے گا؟",
  hindi: () => "माफ़ कीजिए, वह समय क्लीनिक समय से बाहर है — क्लीनिक सोमवार से शनिवार सुबह 9 से शाम 7 बजे तक खुला है, रविवार बंद। क्या सुबह 11 बजे या शाम 5 बजे का सैंपल स्लॉट ठीक रहेगा?",
  spanish: (i) => i === "sunday"
    ? "Lo siento, la clínica cierra los domingos y no puedo confirmar ese día. Abrimos de lunes a sábado, 9am a 7pm. ¿Le reservo un horario de muestra el lunes a las 11am o a las 5pm?"
    : "Lo siento, ese horario está fuera del horario de la clínica (lunes a sábado, 9am a 7pm, última cita 6:30pm). ¿Le funciona un horario de muestra a las 11am o a las 5pm?",
  english: (i) => i === "sunday"
    ? "Sorry — the clinic is closed on Sundays, so I can't confirm that day. We're open Monday to Saturday, 9am to 7pm. Shall I hold a sample slot on Monday at 11am or 5pm instead?"
    : "Sorry — that time is outside clinic hours. We're open Monday to Saturday, 9am to 7pm, with the last appointment at 6:30pm. Would a sample slot at 11am or 5pm work instead?",
};

// ---- Booking state machine validation (transcript bugs 2026-12-27) ----
// The LLM must never confirm without service+day+time+name+phone, a bare
// "yes" is ambiguous, typo days (tomorow/mondya) still count, and a second
// booking starts fresh (phone is never silently reused).
export type BookingState = { service?: string; day?: string; time?: string; name?: string; phone?: string; confirmed?: boolean };
export const emptyBooking = (): BookingState => ({});

const DAY_WORDS: Record<string, string> = {
  today: "today", aaj: "today", aj: "today",
  tomorrow: "tomorrow", tomorow: "tomorrow", tommorow: "tomorrow", tomarrow: "tomorrow", kal: "tomorrow",
  monday: "Monday", mondya: "Monday", mondey: "Monday", peer: "Monday",
  tuesday: "Tuesday", tuesdy: "Tuesday", tusday: "Tuesday", mangal: "Tuesday",
  wednesday: "Wednesday", wednsday: "Wednesday", wensday: "Wednesday", budh: "Wednesday",
  thursday: "Thursday", thursdy: "Thursday", thusday: "Thursday", jumerat: "Thursday",
  friday: "Friday", fridy: "Friday", jumma: "Friday",
  saturday: "Saturday", saturdy: "Saturday", saterday: "Saturday", hafta: "Saturday",
  sunday: "Sunday", sundy: "Sunday", itwaar: "Sunday", itwar: "Sunday",
};
const SERVICE_WORDS: Record<string, string> = {
  cleaning: "cleaning", safai: "cleaning", whitening: "whitening", botox: "Botox",
  filler: "filler", invisalign: "Invisalign", checkup: "check-up", "check-up": "check-up", xray: "check-up + X-ray", "x-ray": "check-up + X-ray",
};

export function extractBooking(text: string, prev: BookingState): BookingState {
  const t = text.toLowerCase();
  let next: BookingState = { ...prev };
  // Second booking after a confirmation starts completely fresh.
  if (prev.confirmed && /book|appointment|chahiye|another|dusri|doosri|ek aur/.test(t)) {
    next = emptyBooking();
  }
  for (const [w, day] of Object.entries(DAY_WORDS)) {
    if (new RegExp(`\\b${w}\\b`).test(t)) { next.day = day; break; }
  }
  for (const [w, svc] of Object.entries(SERVICE_WORDS)) {
    if (t.includes(w)) { next.service = svc; break; }
  }
  const tm = t.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm|bajay|baje)\b/) || t.match(/\b(\d{1,2}):(\d{2})\b/);
  if (tm) next.time = tm[0].trim();
  const nm = text.match(/my name is ([A-Za-z]+)|mera naam ([A-Za-z]+)|naam ([A-Za-z]+) hai|i am ([A-Za-z]+)|main ([A-Za-z]+) hoon/i);
  if (nm) next.name = nm.slice(1).find(Boolean);
  const phones = text.match(/\+?\d[\d\s()\-]{8,}\d/g) ?? [];
  for (const c of phones) {
    const d = c.replace(/\D/g, "");
    if (d.length >= 10 && d.length <= 15) next.phone = d;
  }
  return next;
}

export const missingBookingFields = (b: BookingState): string[] =>
  (["service", "day", "time", "name", "phone"] as const).filter((f) => !b[f]);

export const isBareYes = (text: string) =>
  /^(yes|yeah|yep|ok|okay|haan|han|ji|jee|theek hai|thik hai|confirm|confirm kar do|kar do|done)[.! ]*$/i.test(text.trim());

export const looksConfirmed = (text: string) =>
  /confirmed|booking is done|booked|appointment is set|scheduled for|confirm kar di|booking ho gayi|tentatively scheduled/i.test(text);

const FIELD_ASK: Record<DemoLang, Record<string, string>> = {
  "roman-urdu": {
    service: "Booking confirm karne se pehle, konsi service chahiye — cleaning, whitening, Botox ya check-up?",
    day: "Booking confirm karne se pehle din bata dein — aaj, kal, ya konsa din?",
    time: "Booking confirm karne se pehle waqt bata dein — clinic subah 9 se shaam 7 tak khuli hai.",
    name: "Booking confirm karne se pehle apna naam bata dein.",
    phone: "Booking confirm karne se pehle apna mukammal phone number country code ke saath bhej dein.",
    yes: "Ji, kis cheez ke liye haan? Kya aap appointment book karna chahte hain, ya koi sawal hai — price, timing ya service?",
  },
  english: {
    service: "Before I can confirm, which service would you like — cleaning, whitening, Botox or a check-up?",
    day: "Before I can confirm, which day works — today, tomorrow, or a specific day?",
    time: "Before I can confirm, what time suits you? The clinic is open 9am to 7pm.",
    name: "Before I can confirm, may I have your name?",
    phone: "Before I can confirm, please send your complete phone number including country code.",
    yes: "Yes to what, exactly? Would you like to book an appointment, or ask about prices, hours or a service?",
  },
  urdu: {
    service: "کنفرم کرنے سے پہلے بتائیں کون سی سروس چاہیے — کلیننگ، وائٹننگ، بوٹوکس یا چیک اپ؟",
    day: "کنفرم کرنے سے پہلے دن بتا دیں — آج، کل، یا کون سا دن؟",
    time: "کنفرم کرنے سے پہلے وقت بتا دیں — کلینک صبح 9 سے شام 7 تک کھلا ہے۔",
    name: "کنفرم کرنے سے پہلے اپنا نام بتا دیں۔",
    phone: "کنفرم کرنے سے پہلے اپنا مکمل فون نمبر کنٹری کوڈ کے ساتھ بھیج دیں۔",
    yes: "جی، کس چیز کے لیے ہاں؟ کیا آپ اپائنٹمنٹ بک کرنا چاہتے ہیں یا کوئی سوال ہے؟",
  },
  hindi: {
    service: "कन्फर्म करने से पहले बताएं कौन सी सेवा चाहिए — क्लीनिंग, व्हाइटनिंग, बोटॉक्स या चेक-अप?",
    day: "कन्फर्म करने से पहले दिन बताएं — आज, कल, या कौन सा दिन?",
    time: "कन्फर्म करने से पहले समय बताएं — क्लीनिक सुबह 9 से शाम 7 तक खुला है।",
    name: "कन्फर्म करने से पहले अपना नाम बताएं।",
    phone: "कन्फर्म करने से पहले अपना पूरा फोन नंबर कंट्री कोड के साथ भेजें।",
    yes: "जी, किस चीज़ के लिए हाँ? क्या आप अपॉइंटमेंट बुक करना चाहते हैं या कोई सवाल है?",
  },
  spanish: {
    service: "Antes de confirmar, ¿qué servicio desea: limpieza, blanqueamiento, Botox o revisión?",
    day: "Antes de confirmar, ¿qué día le funciona: hoy, mañana u otro día?",
    time: "Antes de confirmar, ¿a qué hora? La clínica abre de 9am a 7pm.",
    name: "Antes de confirmar, ¿me dice su nombre?",
    phone: "Antes de confirmar, envíe su número completo con código de país.",
    yes: "¿Sí a qué, exactamente? ¿Quiere reservar una cita o preguntar por precios, horarios o un servicio?",
  },
};
export const askForField = (lang: DemoLang, field: string) => FIELD_ASK[lang][field] ?? FIELD_ASK[lang].yes;

const BUSY_MSG: Record<DemoLang, string> = {
  "roman-urdu": "Maazrat, system is waqt busy hai — maine dobara koshish bhi ki. Ek lamha ruk kar apna message phir bhej dein, ya WhatsApp par humari team se baat kar lein.",
  english: "Sorry — the demo is busy right now even after a retry. Please send your message again in a moment, or message our team on WhatsApp.",
  urdu: "معذرت، سسٹم اس وقت مصروف ہے — دوبارہ کوشش بھی کی۔ ایک لمحہ رک کر پیغام پھر بھیج دیں۔",
  hindi: "माफ़ कीजिए, सिस्टम अभी व्यस्त है — दोबारा कोशिश भी की। एक पल रुककर संदेश फिर भेजें।",
  spanish: "Lo siento, el sistema está ocupado ahora mismo incluso tras reintentar. Envíe su mensaje de nuevo en un momento.",
};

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
  const bookingRef = useRef<BookingState>(emptyBooking());

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    const history = [...messages, { role: "user" as const, content: text }];
    setInput("");
    if (incompletePhone(text)) {
      setMessages([...history, { role: "assistant", content: PHONE_ASK[detectDemoLang(text)] }]);
      return;
    }
    const issue = slotIssue(text);
    if (issue) {
      setMessages([...history, { role: "assistant", content: SLOT_ASK[detectDemoLang(text)](issue) }]);
      return;
    }
    bookingRef.current = extractBooking(text, bookingRef.current);
    if (isBareYes(text)) {
      const missing = missingBookingFields(bookingRef.current);
      const inBooking = Boolean(bookingRef.current.service || bookingRef.current.day || bookingRef.current.time);
      if (!inBooking || missing.length > 0) {
        const field = inBooking ? missing[0] : "yes";
        setMessages([...history, { role: "assistant", content: askForField(detectDemoLang(text), field) }]);
        return;
      }
    }
    setMessages(history);
    setBusy(true);
    let soFar = "";
    const attempt = async (): Promise<Response> => fetch(CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map((m, i) => {
            if (m.role !== "user") return m;
            const pin = `[Language rule: ${LANG_PIN[detectDemoLang(m.content)]} Answer the actual question first; do not repeat the booking flow.]`;
            return i === 1
              ? { role: "user" as const, content: `${CLINIC_CONTEXT}\n\n${pin}\nPatient: ${m.content}` }
              : { role: "user" as const, content: `${pin}\nPatient: ${m.content}` };
          }),
        }),
      });
    try {
      let resp = await attempt();
      if (!resp.ok) {
        await new Promise((r) => setTimeout(r, 900));
        resp = await attempt();
      }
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
      // State-machine gate: never let a confirmation through incomplete.
      if (looksConfirmed(soFar)) {
        const missing = missingBookingFields(bookingRef.current);
        if (missing.length > 0) {
          soFar = askForField(detectDemoLang(text), missing[0]);
          setMessages([...history, { role: "assistant", content: soFar }]);
        } else {
          bookingRef.current = { ...bookingRef.current, confirmed: true };
        }
      }
    } catch {
      setMessages([...history, {
        role: "assistant",
        content: BUSY_MSG[detectDemoLang(text)],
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
          onClick={() => { setMessages([{ role: "assistant", content: WELCOME }]); setInput(""); bookingRef.current = emptyBooking(); }}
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
