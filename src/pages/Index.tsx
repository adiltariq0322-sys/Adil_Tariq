import { lazy, Suspense, useEffect } from "react";
import ScrollProgress from "@/components/portfolio/ScrollProgress";
import Navbar from "@/components/portfolio/Navbar";
import Hero from "@/components/portfolio/Hero";
import WhatsAppButton from "@/components/portfolio/WhatsAppButton";
import SectionDivider from "@/components/portfolio/SectionDivider";
import TechMarquee from "@/components/portfolio/TechMarquee";

// Lazy load below-the-fold sections
const AIChatbot = lazy(() => import("@/components/portfolio/AIChatbot"));
const About = lazy(() => import("@/components/portfolio/About"));
const Services = lazy(() => import("@/components/portfolio/Services"));
const HowItWorks = lazy(() => import("@/components/portfolio/HowItWorks"));
const CtaBand = lazy(() => import("@/components/portfolio/CtaBand"));
const Products = lazy(() => import("@/components/portfolio/Products"));
const AllProjects = lazy(() => import("@/components/portfolio/AllProjects"));
const Skills = lazy(() => import("@/components/portfolio/Skills"));
const FAQ = lazy(() => import("@/components/portfolio/FAQ"));
const LatestBlog = lazy(() => import("@/components/portfolio/LatestBlog"));
const ServicesByIndustry = lazy(() => import("@/components/portfolio/ServicesByIndustry"));
const Contact = lazy(() => import("@/components/portfolio/Contact"));
const Footer = lazy(() => import("@/components/portfolio/Footer"));
const ParallaxSection = lazy(() => import("@/components/portfolio/ParallaxSection"));
const SectionReveal = lazy(() => import("@/components/portfolio/SectionReveal"));

const SectionFallback = () => <div className="min-h-[200px]" />;

const Index = () => {
  // BeyondSEO 2026-12-04: sub-pages rewrite title/canonical/meta in
  // effects and never restore them, so SPA navigation back home kept
  // e.g. the /blog canonical. Reset to the homepage values on mount.
  useEffect(() => {
    document.title =
      "Xavan Solutions — AI Agents, Business Websites & Automation";
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical)
      canonical.setAttribute("href", "https://xavansolutions.com/");
    const desc = document.querySelector('meta[name="description"]');
    if (desc)
      desc.setAttribute(
        "content",
        "Xavan Solutions builds business websites, Flutter mobile apps, RAG chatbots, AI voice agents, WhatsApp AI receptionists and n8n automations for global clients. Free quote in 24h."
      );
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl)
      ogUrl.setAttribute("content", "https://xavansolutions.com/");
  }, []);

  return (
  <div className="gradient-bg-animated min-h-screen relative">
    <ScrollProgress />
    <Navbar />
    <main className="relative z-10">
      <Hero />
      <TechMarquee />

      <Suspense fallback={<SectionFallback />}>
        <SectionDivider />
        <SectionReveal variant="blur">
          <ParallaxSection speed={0.15}>
            <About />
          </ParallaxSection>
        </SectionReveal>

        <SectionDivider />
        <SectionReveal variant="scale">
          <Services />
        </SectionReveal>

        <SectionDivider />
        <SectionReveal variant="fade-up">
          <HowItWorks />
        </SectionReveal>

        <CtaBand headline="Your competitors are already answering every call. Are you?" sub="See exactly what it costs to fix that — published prices, no sales call required." />

        <SectionDivider />
        <SectionReveal variant="fade-up">
          <ServicesByIndustry />
        </SectionReveal>

        <SectionDivider />
        <SectionReveal variant="fade-up">
          <Products />
        </SectionReveal>

        <SectionDivider />
        <SectionReveal variant="fade-up">
          <ParallaxSection speed={0.15}>
            <AllProjects />
          </ParallaxSection>
        </SectionReveal>

        <SectionDivider />
        <SectionReveal variant="slide-left">
          <Skills />
        </SectionReveal>

        {/* Testimonials removed 2026-12-15: names/metrics unverified.
            Restore only with real client proof Adil confirms. */}

        <CtaBand headline="Ready to be seen as the leader in your market?" sub="Begin with a private consultation and a bespoke demo crafted for your brand. You judge the result before any commitment." />

        <SectionDivider />
        <SectionReveal variant="blur">
          <FAQ />
        </SectionReveal>

        <SectionDivider />
        <SectionReveal variant="fade-up">
          <LatestBlog />
        </SectionReveal>

        <SectionDivider />
        <SectionReveal variant="blur">
          <Contact />
        </SectionReveal>

        <Footer />
      </Suspense>
    </main>
    <div className="fixed bottom-0 inset-x-0 z-40 sm:hidden border-t border-border bg-background/95 backdrop-blur px-4 py-3 flex gap-3">
      <a href="/quote" className="flex-1 text-center min-h-11 flex items-center justify-center rounded-sm bg-primary text-primary-foreground font-heading font-semibold text-sm">Get Instant Pricing</a>
      <a href="#contact" className="flex-1 text-center min-h-11 flex items-center justify-center rounded-sm border border-secondary/50 font-heading font-semibold text-sm text-foreground">Private Demo</a>
    </div>
    <WhatsAppButton />
    <Suspense fallback={null}>
      <AIChatbot />
    </Suspense>
  </div>
  );
};

export default Index;
