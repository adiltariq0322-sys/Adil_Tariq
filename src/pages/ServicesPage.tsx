import { useEffect } from "react";
import Navbar from "@/components/portfolio/Navbar";
import Footer from "@/components/portfolio/Footer";
import Services from "@/components/portfolio/Services";
import AmbientGlow from "@/components/portfolio/AmbientGlow";

/**
 * Dedicated /services page. Renders the identical Services block as the
 * homepage (same component, same copy) with an h1 for this route.
 * Individual service pages remain live for SEO.
 */
const ServicesPage = () => {
  useEffect(() => {
    document.title = "Services for Dental & Aesthetic Clinics | Xavan Solutions";
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", "https://xavansolutions.com/services");
    const desc = document.querySelector('meta[name="description"]');
    if (desc)
      desc.setAttribute(
        "content",
        "Six systems for dental and aesthetic clinics: AI voice reception and intelligent booking, conversational patient engagement, patient reactivation systems, conversion-focused clinic websites, local visibility and AI search presence, and a growth content and video studio.",
      );
  }, []);

  return (
    <div className="gradient-bg-animated relative min-h-screen">
      <AmbientGlow />
      <Navbar />
      <main className="relative z-10 pt-16 sm:pt-20">
        <Services headingLevel="h1" />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
};

export default ServicesPage;
