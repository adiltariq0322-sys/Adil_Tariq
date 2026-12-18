import { Analytics } from "@vercel/analytics/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";

// Heavy sub-pages load on demand so the homepage bundle stays small.
const AiSkinSpecialist = lazy(() => import("./pages/AiSkinSpecialist.tsx"));
const AdilGPT = lazy(() => import("./pages/AdilGPT.tsx"));
const NoirPantry = lazy(() => import("./pages/NoirPantry.tsx"));
const Blog = lazy(() => import("./pages/Blog.tsx"));
const BlogPost = lazy(() => import("./pages/BlogPost.tsx"));
const Quote = lazy(() => import("./pages/Quote.tsx"));
const ServicePage = lazy(() => import("./pages/ServicePage.tsx"));
const Pricing = lazy(() => import("./pages/Pricing.tsx"));
// Service landing pages from the 2026-12-17 keyword research — one page
// per buyer pain (seo-for-dentists, missed-call-text-back, ...).
import servicePagesData from "./data/services.json";
import { faqs as homepageFaqs } from "./components/portfolio/FAQ.tsx";

const queryClient = new QueryClient();

// Scroll to the element matching the URL hash after a route change (e.g.
// navbar link from /blog to /#services), or to the top when the new route
// has no hash. Without this, a hash link from another route lands on the
// homepage but never scrolls to the section. The homepage sections are
// lazy-loaded, so retry briefly until the target is mounted.
function ScrollToHash() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const id = hash.slice(1);
    let attempts = 0;
    let timer: number | undefined;
    const attempt = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      attempts += 1;
      if (attempts < 12) timer = window.setTimeout(attempt, 200);
    };
    timer = window.setTimeout(attempt, 100);
    return () => window.clearTimeout(timer);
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
    } else {
      const page = (servicePagesData as { slug: string; faqs?: { q: string; a: string }[] }[]).find(
        (s) => `/${s.slug}` === pathname
      );
      if (page?.faqs?.length) {
        content = JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: page.faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        });
      }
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

const isMobile =
  typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;

const App = () => (
  <MotionConfig
    reducedMotion={isMobile ? "always" : "user"}
    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
  >
  <QueryClientProvider client={queryClient}>
    <Analytics />
    <LanguageProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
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
              {(servicePagesData as { slug: string }[]).map((p) => (
                <Route key={p.slug} path={`/${p.slug}`} element={<ServicePage slug={p.slug} />} />
              ))}
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
  </MotionConfig>
);

export default App;
