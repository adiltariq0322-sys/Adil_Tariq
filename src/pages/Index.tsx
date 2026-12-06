import { lazy, Suspense, useEffect } from "react";
import CustomCursor from "@/components/portfolio/CustomCursor";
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
const Products = lazy(() => import("@/components/portfolio/Products"));
const AllProjects = lazy(() => import("@/components/portfolio/AllProjects"));
const Skills = lazy(() => import("@/components/portfolio/Skills"));
const Testimonials = lazy(() => import("@/components/portfolio/Testimonials"));
const FAQ = lazy(() => import("@/components/portfolio/FAQ"));
const LatestBlog = lazy(() => import("@/components/portfolio/LatestBlog"));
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
      "Hafiz Adil — Generative AI Engineer & RAG Chatbot Expert";
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical)
      canonical.setAttribute("href", "https://adil-tariq-ai.vercel.app/");
    const desc = document.querySelector('meta[name="description"]');
    if (desc)
      desc.setAttribute(
        "content",
        "Freelance Generative AI Engineer building business websites, Flutter mobile apps, RAG chatbots, AI voice agents, WhatsApp AI receptionists and n8n automations for global clients. Free quote in 24h."
      );
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl)
      ogUrl.setAttribute("content", "https://adil-tariq-ai.vercel.app/");
  }, []);

  return (
  <div className="gradient-bg-animated min-h-screen relative md:cursor-none">
    <ScrollProgress />
    <CustomCursor />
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

        <SectionDivider />
        <SectionReveal variant="slide-right">
          <ParallaxSection speed={0.1}>
            <Testimonials />
          </ParallaxSection>
        </SectionReveal>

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
    <WhatsAppButton />
    <Suspense fallback={null}>
      <AIChatbot />
    </Suspense>
  </div>
  );
};

export default Index;
