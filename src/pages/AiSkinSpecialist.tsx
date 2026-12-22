import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, Mic, Video, MessageSquare, LayoutDashboard, FileText } from "lucide-react";
import { SkinShell } from "@/components/skin/SkinShell";
import { Hero } from "@/components/skin/Hero";
import { Features } from "@/components/skin/Features";
import { ImageAnalysisPanel } from "@/components/skin/ImageAnalysis";
import { VoiceConsultationPanel } from "@/components/skin/VoiceConsultation";
import { VideoAnalysisPanel } from "@/components/skin/VideoAnalysis";
import { ChatbotPanel } from "@/components/skin/Chatbot";
import { Dashboard } from "@/components/skin/Dashboard";
import { ReportDialog } from "@/components/skin/ReportDialog";
import type { ImageAnalysis } from "@/lib/skinApi";

const TABS = [
  { id: "image", label: "Image", icon: Camera },
  { id: "voice", label: "Voice", icon: Mic },
  { id: "video", label: "Video", icon: Video },
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
] as const;

type TabId = (typeof TABS)[number]["id"];

const AiSkinSpecialist = () => {
  const [tab, setTab] = useState<TabId>("image");
  const [reportOpen, setReportOpen] = useState(false);
  const [reportData, setReportData] = useState<ImageAnalysis | null>(null);
  const [reportImage, setReportImage] = useState("");
  const consultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = "AI Skin Specialist — Voice, Image & Video Consultation | Xavan Solutions";
    const desc = document.querySelector('meta[name="description"]');
    const content =
      "AI-powered skin consultation assistant. Upload an image, record voice, or submit video for skin condition analysis with confidence scores.";
    if (desc) desc.setAttribute("content", content);
    else {
      const m = document.createElement("meta");
      m.name = "description";
      m.content = content;
      document.head.appendChild(m);
    }
    const setMetaBy = (attr: string, key: string, value: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", value);
    };
    const pageTitle = "AI Skin Specialist — Voice, Image & Video Consultation | Xavan Solutions";
    setMetaBy("property", "og:title", pageTitle);
    setMetaBy("property", "og:description", content);
    setMetaBy("property", "og:url", "https://xavansolutions.com/ai-skin-specialist");
    setMetaBy("name", "twitter:title", pageTitle);
    setMetaBy("name", "twitter:description", content);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", "https://xavansolutions.com/ai-skin-specialist");
    else {
      const link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      link.setAttribute("href", "https://xavansolutions.com/ai-skin-specialist");
      document.head.appendChild(link);
    }
  }, []);

  const scrollToConsult = () => consultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <SkinShell>
      <Hero onStart={scrollToConsult} onDemo={scrollToConsult} />
      <Features />

      <section ref={consultRef} className="mt-20 sm:mt-28 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold">AI Consultation</h2>
          <p className="text-muted-foreground mt-3">Choose how you'd like to share your concern.</p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`relative px-4 py-2 rounded-full text-sm font-medium transition flex items-center gap-2 ${
                  active
                    ? "text-white"
                    : "text-muted-foreground hover:text-foreground border border-white/10 bg-white/[0.02]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="tab-bg"
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-sky-500 to-teal-500 -z-10"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <t.icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {tab === "image" && (
            <ImageAnalysisPanel
              onReport={(r, img) => {
                setReportData(r);
                setReportImage(img);
              }}
            />
          )}
          {tab === "voice" && <VoiceConsultationPanel />}
          {tab === "video" && <VideoAnalysisPanel />}
          {tab === "chat" && <ChatbotPanel />}
          {tab === "dashboard" && <Dashboard />}
        </motion.div>

        {reportData && tab === "image" && (
          <div className="mt-4 flex justify-end">
            <button
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition"
            >
              <FileText className="w-4 h-4" /> Generate Report
            </button>
          </div>
        )}
      </section>

      <section className="mt-20 sm:mt-28 text-center max-w-2xl mx-auto">
        <h2 className="font-heading text-2xl sm:text-3xl font-bold">
          Want an AI assistant like this for your business?
        </h2>
        <p className="text-muted-foreground mt-3 leading-relaxed">
          I build AI agents, chatbots and automation for distinguished businesses. See what
          yours would cost — or tell me what your team spends its time on.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-6">
          <a
            href="/quote" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center rounded-full bg-gradient-to-r from-sky-500 to-teal-500 px-6 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition"
          >
            See instant pricing
          </a>
          <a
            href="/#contact"
            className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.02] px-6 py-2.5 text-sm font-semibold text-foreground hover:bg-white/10 transition"
          >
            Get in touch
          </a>
        </div>
      </section>

      <ReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        result={reportData}
        image={reportImage}
      />
    </SkinShell>
  );
};

export default AiSkinSpecialist;
