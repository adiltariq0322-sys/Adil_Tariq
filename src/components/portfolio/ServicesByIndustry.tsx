import { memo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import servicesData from "@/data/services.json";

// Homepage links to the niche service pages (2026-12-18 audit: homepage
// had 36 links, none to the Dec 17 niche pages — they were orphans).
const LABELS: Record<string, string> = {
  "dental-answering-service": "AI receptionist for dental clinics",
  "seo-for-dentists": "SEO for dentists",
  "dental-website-design": "Dental website design",
  "ai-receptionist-for-hvac": "AI receptionist for HVAC",
  "ai-receptionist-for-plumbers": "AI receptionist for plumbers",
  "restaurant-website-design": "Restaurant website design",
  "ai-receptionist-for-small-business": "AI receptionist for growing brands",
  "ai-receptionist-canada": "AI receptionist in Canada",
  "ai-receptionist-australia": "AI receptionist in Australia",
  "missed-call-text-back": "Missed-call text-back",
  "after-hours-answering-service": "After-hours answering service",
  "ai-receptionist-cost": "AI receptionist cost",
  "ai-receptionist-vs-answering-service": "AI receptionist vs answering service",
  "local-seo": "Local SEO",
  "ai-seo": "AI SEO / AI visibility",
  "ai-ugc-video-ads": "AI UGC video ads",
  "ai-receptionist-for-med-spas": "AI receptionist for med spas",
  "ai-receptionist-for-law-firms": "AI receptionist for law firms",
  "ai-lead-follow-up": "AI lead follow-up (speed to lead)",
};

const ServicesByIndustry = memo(() => (
  <section id="services-by-industry" className="section-padding relative scroll-mt-20">
    <div className="max-w-6xl mx-auto px-4">
      <h2 className="font-heading font-bold text-3xl sm:text-4xl">Find your industry</h2>
      <p className="text-muted-foreground mt-3 max-w-2xl leading-relaxed">
        Pick your business type. Each page explains the problem, what you get, and the price — no searching.
        Full numbers are on the{" "}
        <Link to="/pricing" target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">pricing page</Link>.
      </p>
      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-8">
        {(servicesData as { slug: string; h1: string }[]).map((p) => (
          <li key={p.slug}>
            <Link
              to={`/${p.slug}`} target="_blank" rel="noopener noreferrer"
              className="glass-card rounded-2xl px-5 py-4 flex items-center justify-between gap-3 text-sm font-heading font-semibold hover:border-secondary transition-colors"
            >
              <span>{LABELS[p.slug] ?? p.h1}</span>
              <ArrowRight size={16} className="text-secondary shrink-0" />
            </Link>
          </li>
        ))}
        <li>
          <Link
            to="/missed-call-calculator" target="_blank" rel="noopener noreferrer"
            className="glass-card rounded-2xl px-5 py-4 flex items-center justify-between gap-3 text-sm font-heading font-semibold hover:border-secondary transition-colors"
          >
            <span>Missed call calculator (free tool)</span>
            <ArrowRight size={16} className="text-secondary shrink-0" />
          </Link>
        </li>
      </ul>
    </div>
  </section>
));

ServicesByIndustry.displayName = "ServicesByIndustry";
export default ServicesByIndustry;
