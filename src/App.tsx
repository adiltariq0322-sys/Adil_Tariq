import { Analytics } from "@vercel/analytics/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect, useRef } from "react";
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
      if (routeChanged) window.scrollTo({ top: 0, behavior: "instant" });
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
