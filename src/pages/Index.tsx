import { useEffect, useState } from "react";
import ScrollProgress from "@/components/portfolio/ScrollProgress";
import AmbientGlow from "@/components/portfolio/AmbientGlow";
import Navbar from "@/components/portfolio/Navbar";
import Hero from "@/components/portfolio/Hero";
import SectionDivider from "@/components/portfolio/SectionDivider";
import TechMarquee from "@/components/portfolio/TechMarquee";
import About from "@/components/portfolio/About";
import Services from "@/components/portfolio/Services";
import Testimonials from "@/components/portfolio/Testimonials";
import HowItWorks from "@/components/portfolio/HowItWorks";
import CtaBand from "@/components/portfolio/CtaBand";
import Products from "@/components/portfolio/Products";
import AllProjects from "@/components/portfolio/AllProjects";
import Skills from "@/components/portfolio/Skills";
import FAQ from "@/components/portfolio/FAQ";
import LatestBlog from "@/components/portfolio/LatestBlog";
import ServicesByIndustry from "@/components/portfolio/ServicesByIndustry";
import WaysIn from "@/components/portfolio/WaysIn";
import Contact from "@/components/portfolio/Contact";
import Footer from "@/components/portfolio/Footer";
import ParallaxSection from "@/components/portfolio/ParallaxSection";
import SectionReveal from "@/components/portfolio/SectionReveal";

// Homepage sections are imported eagerly, NOT lazy: with lazy sections the
// first paint is only hero-height, so on refresh the browser's scroll
// restoration clamps to that short page and throws the visitor back to the
// hero photo instead of where they were (Adil reported exactly this).
// Full height on first render = restoration lands correctly. The chatbot
// and WhatsApp button are lazy and site-wide in App.tsx.
const Index = () => {
  const [showSticky, setShowSticky] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowSticky(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // BeyondSEO 2026-12-04: sub-pages rewrite title/canonical/meta in
  // effects and never restore them, so SPA navigation back home kept
  // e.g. the /blog canonical. Reset to the homepage values on mount.
  useEffect(() => {
    document.title =
      "Dental & Aesthetic Clinic AI Receptionist | Xavan Solutions";
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical)
      canonical.setAttribute("href", "https://xavansolutions.com/");
    const desc = document.querySelector('meta[name="description"]');
    if (desc)
      desc.setAttribute(
        "content",
        "AI receptionist for dental & aesthetic clinics in the USA, Canada & Australia: answers missed calls, books patients, reactivates dormant lists. Free demo."
      );
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl)
      ogUrl.setAttribute("content", "https://xavansolutions.com/");
  }, []);

  return (
  <div className="gradient-bg-animated min-h-screen relative pb-20 sm:pb-0">
    {/* Fixed neuron/constellation layer behind all sections (z-0);
        main content paints above it at z-10. */}
    <AmbientGlow />
    <ScrollProgress />
    <Navbar />
    <main className="relative z-10">
      <Hero />
      <TechMarquee />

      <>
        {/* Proof early, right after the hero — the buyer sees real
            client words before the service list (CUBIG pattern). */}
        <SectionDivider />
        <SectionReveal>
          <Testimonials />
        </SectionReveal>

        <SectionDivider />
        <SectionReveal>
          <Services />
        </SectionReveal>

        <CtaBand headline="Not sure which system you need first?" sub="Book a private consultation — we find the one leak first, then show you a tailored demo." />

        <SectionDivider />
        <SectionReveal>
          <ParallaxSection speed={0.15}>
            <About />
          </ParallaxSection>
        </SectionReveal>

        <SectionDivider />
        <SectionReveal>
          <HowItWorks />
        </SectionReveal>

        <CtaBand headline="Your competitors are already answering every call. Are you?" sub="See exactly what it costs to fix that — published prices, no sales call required." />

        <SectionDivider />
        <SectionReveal>
          <ServicesByIndustry />
        </SectionReveal>

        <SectionDivider />
        <SectionReveal>
          <WaysIn />
        </SectionReveal>

        <SectionDivider />
        <SectionReveal>
          <Products />
        </SectionReveal>

        <SectionDivider />
        <SectionReveal>
          <ParallaxSection speed={0.15}>
            <AllProjects />
          </ParallaxSection>
        </SectionReveal>

        <SectionDivider />
        <SectionReveal>
          <Skills />
        </SectionReveal>

        <CtaBand headline="Ready to be seen as the leader in your market?" sub="Begin with a private consultation and a bespoke demo crafted for your brand. You judge the result before any commitment." />

        <SectionDivider />
        <SectionReveal>
          <FAQ />
        </SectionReveal>

        <CtaBand headline="Still deciding? Start with the sample." sub="No commitment — see how it works, then book a private consultation when you are ready." />

        <SectionDivider />
        <SectionReveal>
          <LatestBlog />
        </SectionReveal>

        <SectionDivider />
        <SectionReveal>
          <Contact />
        </SectionReveal>

        <Footer />
      </>
    </main>
    <div className={`fixed bottom-0 inset-x-0 z-40 sm:hidden border-t border-border bg-background/95 backdrop-blur px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex gap-3 transition-transform duration-300 ${showSticky ? "translate-y-0" : "translate-y-full pointer-events-none"}`}>
      <a href="#contact" data-cta="book-consultation" className="flex-1 text-center min-h-11 flex items-center justify-center rounded-sm bg-primary text-primary-foreground font-heading font-semibold text-sm">Book a Clinic Demo · 20s</a>
      <a href="/demo" target="_blank" rel="noopener noreferrer" data-cta="see-sample" className="flex-1 text-center min-h-11 flex items-center justify-center rounded-sm border border-secondary/50 font-heading font-semibold text-sm text-foreground">See a Sample</a>
    </div>
    {/* Chatbot + WhatsApp now mount site-wide in App.tsx
        (GlobalContactWidgets) — do not re-add them here or the
        homepage will show duplicates. */}
  </div>
  );
};

export default Index;
