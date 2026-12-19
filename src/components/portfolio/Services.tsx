import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Brain, Bot, Workflow, Code2, Globe, AudioLines, Clapperboard, Megaphone, Search, Smartphone, ArrowRight, type LucideIcon } from "lucide-react";
import { useRef, type MouseEvent, memo } from "react";
import { useIsMobile } from "@/hooks/use-mobile";

interface ServiceCardProps {
  icon: LucideIcon;
  title: string;
  desc: string;
  index: number;
  core?: boolean;
  guide?: { href: string; label: string };
}

const TiltCard = ({ icon: Icon, title, desc, index, core, guide }: ServiceCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), { stiffness: 300, damping: 30 });

  const handleMouse = (e: MouseEvent) => {
    if (isMobile || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => { x.set(0); y.set(0); };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      onMouseMove={handleMouse}
      onMouseLeave={handleLeave}
      style={isMobile ? {} : { rotateX, rotateY, transformStyle: "preserve-3d" }}
      className="glass-card-hover p-6 sm:p-8 cursor-default group relative overflow-hidden"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-secondary/45 to-transparent" />
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-md bg-muted border border-border flex items-center justify-center mb-4 sm:mb-5 group-hover:border-secondary/40 transition-colors duration-300">
        <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-primary group-hover:text-secondary transition-colors duration-300" />
      </div>
      {core && <p className="text-[10px] tracking-[0.25em] uppercase text-secondary mb-2 font-body">Core service</p>}
      <h3 className="font-heading font-semibold text-base sm:text-lg text-foreground mb-2">{title}</h3>
      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-4">{desc}</p>
      <a
        href="#contact"
        aria-label={`Request a private demo for ${title}`}
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-body text-primary hover:text-secondary transition-colors"
      >
        Request a private demo <ArrowRight className="w-3.5 h-3.5" />
      </a>
      {guide && (
        <a
          href={guide.href}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-4 inline-flex items-center gap-1.5 text-xs sm:text-sm font-body text-muted-foreground hover:text-secondary transition-colors"
        >
          {guide.label} <ArrowRight className="w-3.5 h-3.5" />
        </a>
      )}
    </motion.div>
  );
};

const services = [
  { icon: AudioLines, core: true, title: "AI Receptionists That Answer Every Call", desc: "An AI receptionist that answers every call, books appointments and qualifies leads 24/7 — so you never miss a customer call.", guide: { href: "/blog/ai-voice-receptionist", label: "AI receptionists, explained" } },
  { icon: Bot, core: true, title: "Chat Agents That Answer Customers 24/7", desc: "Chat agents trained on your business — your prices, policies and FAQs — answering customers 24/7 on your website and WhatsApp.", guide: { href: "/blog/what-is-a-rag-chatbot", label: "What is a RAG chatbot?" } },
  { icon: Globe, core: true, title: "Websites That Turn Visitors Into Calls", desc: "Fast, signature websites and online stores that turn visitors into enquiries and bookings." },
  { icon: Workflow, core: true, title: "Automation So No Enquiry Is Missed", desc: "Business automation for bookings, follow-ups and CRM updates — follow-ups that send themselves, so no enquiry is missed.", guide: { href: "/blog/automate-with-n8n", label: "How n8n automation works" } },
  { icon: Brain, title: "AI Agents That Do the Follow-Up", desc: "Custom AI agents that answer, book and follow up — automating decisions and opening new revenue." },
  { icon: Search, title: "Get Found on Google and in AI Answers", desc: "Rank on Google and in AI answers from ChatGPT and Gemini when customers search near you.", guide: { href: "/blog/google-ai-answers-your-brand-search", label: "Google AI and your brand search" } },
  { icon: Code2, title: "AI Connected to Your Existing Tools", desc: "Add AI to the tools you already use — production-grade Python backends and APIs that connect AI to your existing software." },
  { icon: Smartphone, title: "Apps Your Customers Keep on Their Phone", desc: "Flutter apps for Android and iOS from one codebase — fast, native-feel, connected to your website, chatbot and automation." },
  { icon: Clapperboard, title: "Video Ads That Make Buying Easy", desc: "UGC-style video ads for TikTok, Reels and Facebook that make your product clear, relatable and easy to buy." },
  { icon: Megaphone, title: "Ads Measured on Leads and Sales", desc: "AI-assisted campaigns and ad creative for Facebook, Instagram, TikTok and Google — measured on leads and sales, with instant follow-up so ad leads don't go cold." },
];

const Services = memo(() => (
  <section id="services" className="section-padding relative scroll-mt-20">
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12 sm:mb-16"
      >
        <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-secondary mb-3 font-body">Core Services</p>
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-heading font-bold text-foreground mb-4">The core systems distinguished businesses grow on</h2>
        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto px-2">AI receptionists and chat agents, business websites, and automation — designed, built and supported by our team for distinguished businesses in the USA, Canada, Australia and worldwide. Secure cloud, measured by data.</p>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6" style={{ perspective: 1000 }}>
        {services.map((s, i) => (
          <TiltCard key={s.title} {...s} index={i} />
        ))}
      </div>
      <p className="text-center mt-10 text-sm text-muted-foreground">
        Want a price before a call?{" "}
        <a href="/quote" target="_blank" rel="noopener noreferrer" className="font-heading font-semibold text-secondary hover:underline underline-offset-4">
          See instant pricing
        </a>
      </p>
    </div>
  </section>
));

Services.displayName = "Services";
export default Services;
