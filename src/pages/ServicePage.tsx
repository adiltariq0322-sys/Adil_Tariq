import { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/portfolio/Navbar";
import Footer from "@/components/portfolio/Footer";
import ParticleField from "@/components/portfolio/ParticleField";
import servicesData from "@/data/services.json";

// Data-driven service landing pages (2026-12-17 keyword research):
// one page per buyer pain, copy written naturally around how owners
// actually search. Content lives in src/data/services.json so the
// prerender script can build static HTML + schema from the same source.

export interface ServicePageData {
  slug: string;
  title: string;
  description: string;
  h1: string;
  intro: string[];
  painPoints: string[];
  included: string[];
  steps: string[];
  pricing: string;
  faqs: { q: string; a: string }[];
  related: string[];
  blogLinks: { slug: string; label: string }[];
  demoLink?: { href: string; label: string };
  spotlight?: {
    eyebrow: string;
    title: string;
    body: string[];
    points?: string[];
  };
  sections?: {
    eyebrow: string;
    title: string;
    body: string[];
    points?: string[];
    link?: { href: string; label: string };
  }[];
}

export const servicePages = servicesData as ServicePageData[];

const ServicePage = ({ slug }: { slug: string }) => {
  const page = servicePages.find((p) => p.slug === slug);

  useEffect(() => {
    if (!page) return;
    document.title = page.title;
    const setMeta = (selector: string, attr: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, content);
    };
    setMeta('meta[name="description"]', "content", page.description);
    setMeta('meta[property="og:title"]', "content", page.title);
    setMeta('meta[property="og:description"]', "content", page.description);
    setMeta('meta[property="og:url"]', "content", `https://xavansolutions.com/${page.slug}`);
    setMeta('meta[name="twitter:title"]', "content", page.title);
    setMeta('meta[name="twitter:description"]', "content", page.description);
    setMeta('link[rel="canonical"]', "href", `https://xavansolutions.com/${page.slug}`);
  }, [page]);

  if (!page) return null;
  const related = page.related
    .map((s) => servicePages.find((p) => p.slug === s))
    .filter(Boolean) as ServicePageData[];

  return (
    <div className="min-h-screen bg-background text-foreground font-body overflow-x-hidden">
      <ParticleField />
      <Navbar />
      <main className="relative z-10 max-w-4xl mx-auto px-4 md:px-8 pt-28 sm:pt-32 pb-20">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
          <h1 className="font-heading font-bold text-4xl sm:text-5xl leading-tight">{page.h1}</h1>
          {page.intro.map((para) => (
            <p key={para.slice(0, 40)} className="text-muted-foreground mt-5 leading-relaxed text-base sm:text-lg">
              {para}
            </p>
          ))}
          <div className="flex flex-wrap gap-3 mt-8">
            <Link to="/#contact" className="btn-neon inline-flex items-center gap-2 text-sm font-heading font-semibold">
              Book a Private Consultation <ArrowRight size={16} />
            </Link>
            <Link
              to="/demo"
              className="inline-flex items-center gap-2 text-sm font-heading font-semibold border border-border rounded-full px-5 py-2.5 hover:border-secondary transition-colors"
            >
              See a Sample
            </Link>
            {page.demoLink && (
              <a
                href={page.demoLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-heading font-semibold border border-border rounded-full px-5 py-2.5 hover:border-secondary transition-colors"
              >
                {page.demoLink.label}
              </a>
            )}
          </div>
        </motion.div>

        {page.spotlight && (
          <section className="glass-card rounded-3xl p-6 sm:p-8 mt-14" aria-label={page.spotlight.title}>
            <p className="text-xs font-heading font-semibold uppercase tracking-[0.22em] text-secondary">
              {page.spotlight.eyebrow}
            </p>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl leading-tight mt-3">
              {page.spotlight.title}
            </h2>
            {page.spotlight.body.map((para) => (
              <p key={para.slice(0, 40)} className="text-muted-foreground mt-4 leading-relaxed">
                {para}
              </p>
            ))}
            {page.spotlight.points && (
              <ul className="mt-6 space-y-3">
                {page.spotlight.points.map((point) => (
                  <li key={point} className="flex gap-3 text-muted-foreground leading-relaxed">
                    <CheckCircle2 size={18} className="text-secondary shrink-0 mt-1" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {page.sections?.map((section) => (
          <motion.section
            key={section.title}
            className="glass-card rounded-3xl p-6 sm:p-8 mt-10"
            aria-label={section.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <p className="text-xs font-heading font-semibold uppercase tracking-[0.22em] text-secondary">{section.eyebrow}</p>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl leading-tight mt-3">{section.title}</h2>
            {section.body.map((para) => (
              <p key={para.slice(0, 40)} className="text-muted-foreground mt-4 leading-relaxed">{para}</p>
            ))}
            {section.points && (
              <ul className="mt-6 space-y-3">
                {section.points.map((point) => (
                  <li key={point} className="flex gap-3 text-muted-foreground leading-relaxed">
                    <CheckCircle2 size={18} className="text-secondary shrink-0 mt-1" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
            {section.link && (
              <Link to={section.link.href} className="inline-flex items-center gap-2 text-sm font-heading font-semibold text-secondary hover:underline mt-6">
                {section.link.label} <ArrowRight size={16} />
              </Link>
            )}
          </motion.section>
        ))}

        <section className="mt-14">
          <h2 className="font-heading font-bold text-2xl sm:text-3xl">Sound familiar?</h2>
          <ul className="mt-5 space-y-3">
            {page.painPoints.map((point) => (
              <li key={point} className="flex gap-3 text-muted-foreground leading-relaxed">
                <CheckCircle2 size={18} className="text-secondary shrink-0 mt-1" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-14">
          <h2 className="font-heading font-bold text-2xl sm:text-3xl">What you get</h2>
          <div className="grid sm:grid-cols-2 gap-4 mt-6">
            {page.included.map((item) => (
              <div key={item} className="glass-card rounded-2xl p-5 flex gap-3">
                <CheckCircle2 size={18} className="text-secondary shrink-0 mt-0.5" />
                <p className="text-sm leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-heading font-bold text-2xl sm:text-3xl">How it works</h2>
          <ol className="mt-6 space-y-4">
            {page.steps.map((step, i) => (
              <li key={step} className="flex gap-4">
                <span className="font-heading font-bold text-secondary text-lg leading-none mt-0.5">{i + 1}.</span>
                <p className="text-muted-foreground leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="glass-card rounded-2xl p-6 sm:p-8 mt-14">
          <h2 className="font-heading font-bold text-2xl">Pricing, plainly</h2>
          <p className="text-muted-foreground mt-3 leading-relaxed">{page.pricing}</p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link to="/#contact" className="btn-neon inline-flex items-center gap-2 text-sm font-heading font-semibold">
              Book a Private Consultation <ArrowRight size={16} />
            </Link>
            <Link to="/demo" className="inline-flex items-center gap-2 text-sm font-heading font-semibold border border-border rounded-full px-5 py-2.5 hover:border-secondary transition-colors">
              See a Sample
            </Link>
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-heading font-bold text-2xl sm:text-3xl">Common questions</h2>
          <div className="mt-6 space-y-6">
            {page.faqs.map((faq) => (
              <div key={faq.q}>
                <h3 className="font-heading font-semibold text-lg">{faq.q}</h3>
                <p className="text-muted-foreground mt-2 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-heading font-bold text-2xl">Related</h2>
          <ul className="mt-4 space-y-2">
            {related.map((r) => (
              <li key={r.slug}>
                <Link to={`/${r.slug}`} target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">
                  {r.h1}
                </Link>
              </li>
            ))}
            {page.blogLinks.map((b) => (
              <li key={b.slug}>
                <Link to={`/blog/${b.slug}`} target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">
                  {b.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ServicePage;
