import { memo } from "react";
import { motion } from "framer-motion";
import { Bot, Layers, Globe, Zap, Award } from "lucide-react";
import portrait from "@/assets/adil-tariq-about.webp";

const highlights = [
  { icon: Bot, label: "Experience", value: "3 Years" },
  { icon: Layers, label: "Focus", value: "AI Agents" },
  { icon: Globe, label: "Clients", value: "USA, Canada, Australia" },
  { icon: Zap, label: "Private Demo", value: "2 Days" },
];

const focusAreas = [
  "Retrieval-Augmented Generation (RAG)",
  "Agentic AI with LangGraph",
  "LangChain pipelines",
  "Multimodal AI (voice + image)",
  "MCP tooling for AI agents",
  "Python APIs with FastAPI & Flask",
];

const About = memo(() => (
  <section id="about" className="section-padding relative scroll-mt-20">
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12 sm:mb-16"
      >
        <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-neon-emerald mb-3 font-body">About Xavan Solutions</p>
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-heading font-bold neon-text shimmer-text">
          A growing AI agency, built around a team
        </h2>
      </motion.div>

      <div className="grid md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-8 md:gap-12 items-center mb-12 sm:mb-16">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative mx-auto w-full max-w-[320px]"
        >
          <div className="absolute -inset-3 rounded-lg bg-secondary/5 blur-xl" />
          <div className="relative glass-card overflow-hidden hover-lift">
            <img
              src={portrait}
              alt="Portrait of Adil Tariq, AI Engineer"
              width={640}
              height={800}
              loading="lazy"
              className="w-full aspect-[4/5] object-cover object-top"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/70 to-transparent p-4">
              <p className="font-heading font-semibold text-foreground text-sm sm:text-base">Adil Tariq</p>
              <p className="text-xs text-neon-emerald">Founder, Xavan Solutions</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-muted-foreground text-sm sm:text-base md:text-lg leading-relaxed space-y-4"
        >
          <p>
            <span className="text-foreground font-semibold">Xavan Solutions</span> is a growing AI agency based in Lahore, Pakistan, founded and led by
            Adil Tariq. Our team works across design, build, automation and support — so every engagement is delivered as an agency,
            not as a one-person project.
          </p>
          <p>
            Our core services are AI receptionists and chat agents, business websites, and automation. We don't sell technology for its
            own sake; we build for outcomes:{" "}
            <span className="text-neon-emerald">more calls, more bookings, more customers</span> — AI systems for distinguished businesses,
            built on secure cloud and measured by data.
          </p>
          <p>
            As the agency grows, so does the work behind it: a Next.js storefront for EverShine, a scroll-cinematic villa website, and a
            website for Azeem Inspiration Institute are already live — alongside AI receptionists and WhatsApp agents built for{" "}
            <span className="text-neon-emerald">real businesses</span>. Every project starts with a working demo, so you judge the result
            before you commit.
          </p>
        </motion.div>
      </div>


      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-12 md:mb-16">
        {highlights.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            className="glass-card-hover p-4 sm:p-6 text-center"
          >
            <item.icon className="w-6 h-6 sm:w-8 sm:h-8 text-neon-emerald mx-auto mb-2 sm:mb-3" />
            <p className="text-lg sm:text-2xl md:text-3xl font-heading font-bold neon-text shimmer-text">{item.value}</p>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">{item.label}</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="glass-card p-5 sm:p-8 mb-6 sm:mb-8"
      >
        <p className="text-xs tracking-[0.3em] uppercase text-neon-emerald mb-2 font-body">Founder Credentials</p>
        <p className="text-sm text-muted-foreground mb-5">Held by founder Adil Tariq — the cloud and data grounding behind how our team builds and measures every system.</p>
        <div className="grid sm:grid-cols-2 gap-6 sm:gap-8">
          <div className="flex gap-4">
            <div className="shrink-0 w-12 h-12 rounded-full neon-border flex items-center justify-center">
              <Award className="w-6 h-6 text-neon-emerald" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="font-heading font-semibold text-base sm:text-lg text-foreground">
                Microsoft Azure Essentials Professional Certificate
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                Microsoft + LinkedIn Learning · Completed December 2026 · Microsoft Azure &amp; Cloud Computing
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="shrink-0 w-12 h-12 rounded-full neon-border flex items-center justify-center">
              <Award className="w-6 h-6 text-neon-emerald" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="font-heading font-semibold text-base sm:text-lg text-foreground">
                Deloitte Data Analytics
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                Forage Virtual Experience Program · Completed December 2026
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="shrink-0 w-12 h-12 rounded-full neon-border flex items-center justify-center">
              <Award className="w-6 h-6 text-neon-emerald" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="font-heading font-semibold text-base sm:text-lg text-foreground">
                Cloud Computing
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                DigiSkills · Completed with 99.81%
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="shrink-0 w-12 h-12 rounded-full neon-border flex items-center justify-center">
              <Award className="w-6 h-6 text-neon-emerald" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="font-heading font-semibold text-base sm:text-lg text-foreground">
                Data Analytics and Business Intelligence
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                DigiSkills · Completed
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="shrink-0 w-12 h-12 rounded-full neon-border flex items-center justify-center">
              <Award className="w-6 h-6 text-neon-emerald" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="font-heading font-semibold text-base sm:text-lg text-foreground">
                Artificial Intelligence using Python
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                DigiSkills · Completed
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="glass-card p-5 sm:p-8"
      >
        <h3 className="font-heading font-semibold text-base sm:text-lg text-foreground mb-4">Current Focus Areas</h3>
        <div className="flex flex-wrap gap-2">
          {focusAreas.map((f) => (
            <span
              key={f}
              className="text-xs sm:text-sm px-3 py-1.5 rounded-full neon-border text-neon-emerald"
            >
              {f}
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  </section>
));

About.displayName = "About";
export default About;
