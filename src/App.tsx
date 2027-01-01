import { Analytics } from "@vercel/analytics/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import serviceRegistry from "./data/service-registry.json";

// Heavy sub-pages load on demand so the homepage bundle stays small.
const AiSkinSpecialist = lazy(() => import("./pages/AiSkinSpecialist.tsx"));
const AdilGPT = lazy(() => import("./pages/AdilGPT.tsx"));
const NoirPantry = lazy(() => import("./pages/NoirPantry.tsx"));
const Blog = lazy(() => import("./pages/Blog.tsx"));
const BlogPost = lazy(() => import("./pages/BlogPost.tsx"));
const Quote = lazy(() => import("./pages/Quote.tsx"));
const ServicePage = lazy(() => import("./pages/ServicePage.tsx"));
const Pricing = lazy(() => import("./pages/Pricing.tsx"));
const ServicesPage = lazy(() => import("./pages/ServicesPage.tsx"));
const ContactPage = lazy(() => import("./pages/ContactPage.tsx"));
const MissedCallCalculator = lazy(() => import("./pages/MissedCallCalculator.tsx"));
const DemoPage = lazy(() => import("./pages/TrustPages.tsx").then(m => ({ default: m.DemoPage })));
const IntegrationsPage = lazy(() => import("./pages/TrustPages.tsx").then(m => ({ default: m.IntegrationsPage })));
const BilingualPage = lazy(() => import("./pages/TrustPages.tsx").then(m => ({ default: m.BilingualPage })));
const CaseStudiesPage = lazy(() => import("./pages/TrustPages.tsx").then(m => ({ default: m.CaseStudiesPage })));
// Site-wide contact widgets (2026-12-20): the chatbot and WhatsApp button
// used to live only in Index.tsx, so /pricing, /demo and every service
// page — exactly where outreach sends prospects — had no way to chat.
// They now mount once at App level for every route. Both stay lazy and
// delayed so first paint / page speed are unaffected. /adilgpt is itself
// a full-page chat, so the floating widgets are skipped there.
const AIChatbot = lazy(() => import("@/components/portfolio/AIChatbot"));
const WhatsAppButton = lazy(() => import("@/components/portfolio/WhatsAppButton"));
const ClinicIntakeWidget = lazy(() => import("@/components/portfolio/ClinicIntake"));

function GlobalContactWidgets() {
  const { pathname } = useLocation();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 2500);
    return () => window.clearTimeout(t);
  }, []);
  if (!ready || pathname === "/adilgpt") return null;
  return (
    <Suspense fallback={null}>
      {/* Homepage stays clean (Adil, 2027-01-01): no WhatsApp floating
          button, no floating trio \u2014 one clean intake CTA + chat.
          WhatsApp floating remains on sub-pages, and WhatsApp links in
          contact/footer content are untouched. */}
      {pathname !== "/" && pathname !== "/services" && <WhatsAppButton />}
      {/* Homepage: ClinicIntake pill hidden too \u2014 the hero carries the
          booking CTA, leaving "Ask Xavan AI" as the single floating
          element. Intake remains on sub-pages. */}
      {pathname !== "/" && pathname !== "/services" && <ClinicIntakeWidget />}
      <AIChatbot />
    </Suspense>
  );
}

// Toasters are not needed for first paint; load after the page.
const Toaster = lazy(() => import("@/components/ui/toaster").then(m => ({ default: m.Toaster })));
const Sonner = lazy(() => import("@/components/ui/sonner").then(m => ({ default: m.Toaster })));
// Service landing pages from the 2026-12-17 keyword research — one page
// per buyer pain (seo-for-dentists, missed-call-text-back, ...).
// Service slugs only, from the generated registry (scripts/generate-
// registry.mjs derives it from services.json at build time) — the full
// services.json loads with the lazy ServicePage chunk, not the homepage.
const SERVICE_SLUGS = serviceRegistry.map((p) => p.slug);
import { faqs as homepageFaqs } from "./components/portfolio/FAQ.tsx";

const queryClient = new QueryClient();

// Scroll handling on navigation — written so the page never fights the
// visitor (Adil reported: scrolling up, the page pulled back down, and a
// refresh threw him back to the hero photo):
//
// - First load / refresh: do nothing without a hash, so the browser's own
//   scroll restoration puts the visitor back where they were. The old code
//   ran window.scrollTo(0, 0) on mount, and the global CSS
//   `scroll-behavior: smooth` turned that into a slow animated ride to the
//   hero that also landed a few hundred px off as lazy sections mounted.
// - Route change (e.g. /blog -> /): jump to the top instantly, or to the
//   hash section when there is one (navbar link to /#services).
// - Hash jumps are instant, never smooth: a smooth scrollIntoView to a
//   section near the footer travels for seconds, and any wheel/touch
//   during that ride fights the animation and the page keeps pulling down.
// - Same-page hash clicks (navbar anchors) are left to the browser's own
//   smooth anchor scrolling; we only step in when the route changed or on
//   first load, where the lazy sections may not be mounted yet. Retries
//   stop the moment the visitor scrolls or touches, so we never yank the
//   page away from them.
function ScrollToHash() {
  const { pathname, hash } = useLocation();
  const prevPathname = useRef<string | null>(null);
  useEffect(() => {
    const isFirstLoad = prevPathname.current === null;
    const routeChanged = !isFirstLoad && prevPathname.current !== pathname;
    prevPathname.current = pathname;

    if (!hash) {
      // Fresh open / refresh must start at the top (Adil, 2026-12-27:
      // site opened at the bottom, hero not visible). Disable browser
      // scroll restoration, which was restoring the previous bottom
      // position, and jump instantly — never smooth.
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      if (isFirstLoad || routeChanged) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      return;
    }
    if (!isFirstLoad && !routeChanged) return; // same-page anchor: browser handles it

    const id = hash.slice(1);
    let attempts = 0;
    let timer: number | undefined;
    let cancelled = false;
    const cancel = () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    const attempt = () => {
      if (cancelled) return;
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "instant", block: "start" });
        return;
      }
      attempts += 1;
      if (attempts < 12) timer = window.setTimeout(attempt, 200);
    };
    timer = window.setTimeout(attempt, 100);
    window.addEventListener("wheel", cancel, { passive: true, once: true });
    window.addEventListener("touchstart", cancel, { passive: true, once: true });
    window.addEventListener("keydown", cancel, { once: true });
    return () => {
      cancel();
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("keydown", cancel);
    };
  }, [pathname, hash]);
  return null;
}


// FAQPage schema must match the visible FAQ on the current route.
// index.html ships the homepage FAQPage (31 Q&A, matching FAQ.tsx);
// prerendered service pages ship their own. On SPA navigation the old
// page's schema used to stay in <head>, so e.g. /pricing carried the
// homepage FAQ with no visible FAQ. This guard removes every FAQPage
// block on route change and re-adds only the current route's own:
// homepage -> the index.html block, service page -> its services.json
// faqs (same source ServicePage renders), anything else -> none.
function FaqSchemaGuard() {
  const { pathname } = useLocation();
  useEffect(() => {
    const blocks = document.querySelectorAll('script[type="application/ld+json"]');
    blocks.forEach((el) => {
      if (el.textContent?.includes('"FAQPage"')) el.remove();
    });
    let content: string | null = null;
    if (pathname === "/") {
      content = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: homepageFaqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      });
    } else if (SERVICE_SLUGS.includes(pathname.slice(1))) {
      // Load services data on demand (same chunk ServicePage uses).
      let cancelled = false;
      import("./data/services.json").then((mod) => {
        if (cancelled) return;
        const data = (mod.default ?? mod) as unknown as { slug: string; faqs?: { q: string; a: string }[] }[];
        const page = data.find((x) => `/${x.slug}` === pathname);
        if (!page?.faqs?.length) return;
        const script = document.createElement("script");
        script.type = "application/ld+json";
        script.id = "route-faq-ld";
        script.textContent = JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: page.faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        });
        document.head.appendChild(script);
      });
      return () => { cancelled = true; };
    }
    if (content) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "route-faq-ld";
      script.textContent = content;
      document.head.appendChild(script);
    }
  }, [pathname]);
  return null;
}

const App = () => (
  <MotionConfig
    // Respect the visitor's own setting on every screen size. The old
    // mobile "always" disabled all transform animation on phones even
    // for visitors who never asked for reduced motion.
    reducedMotion="user"
    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
  >
  <QueryClientProvider client={queryClient}>
    <Analytics />
    <LanguageProvider>
      <TooltipProvider>
        <Suspense fallback={null}><Toaster /><Sonner /></Suspense>
        <BrowserRouter>
          <ScrollToHash />
          <FaqSchemaGuard />
          <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-muted-foreground text-sm">Loading…</div>}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/ai-skin-specialist" element={<AiSkinSpecialist />} />
              <Route path="/adilgpt" element={<AdilGPT />} />
              <Route path="/noir-pantry" element={<NoirPantry />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/quote" element={<Quote />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/missed-call-calculator" element={<MissedCallCalculator />} />
              <Route path="/demo" element={<DemoPage />} />
              <Route path="/integrations" element={<IntegrationsPage />} />
              <Route path="/bilingual-ai-receptionist" element={<BilingualPage />} />
              <Route path="/case-studies" element={<CaseStudiesPage />} />
              {SERVICE_SLUGS.map((slug) => (
                <Route key={slug} path={`/${slug}`} element={<ServicePage slug={slug} />} />
              ))}
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <GlobalContactWidgets />
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
  </MotionConfig>
);

export default App;
