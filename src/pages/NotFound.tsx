import { useEffect } from "react";

// Real 404 (2026-12-25 UX audit: unknown URLs returned 200 + homepage).
// Vercel serves dist/404.html with a 404 status; this component is the
// same page for client-side navigation. Dual CTA, buyer never searches.
const NotFound = () => {
  useEffect(() => {
    document.title = "Page not found | Xavan Solutions";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="text-center max-w-md">
        <p className="text-xs tracking-[0.3em] uppercase text-muted-foreground mb-3">404</p>
        <h1 className="mb-3 text-3xl sm:text-4xl font-heading font-bold">This page does not exist.</h1>
        <p className="mb-8 text-muted-foreground">
          The link may be old. Start here instead — no searching needed.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <a
            href="/contact"
            data-cta="book-consultation"
            className="min-h-11 inline-flex items-center rounded-sm bg-primary px-5 font-heading font-semibold text-sm text-primary-foreground"
          >
            Book a Private Consultation
          </a>
          <a
            href="/demo" target="_blank" rel="noopener noreferrer"
            data-cta="see-sample"
            className="min-h-11 inline-flex items-center rounded-sm border border-secondary/50 px-5 font-heading font-semibold text-sm text-foreground"
          >
            See a Sample
          </a>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          <a href="/" className="hover:text-foreground underline">Home</a>
          {" · "}
          <a href="/pricing" className="hover:text-foreground underline">Pricing</a>
          {" · "}
          <a href="/blog" className="hover:text-foreground underline">Blog</a>
        </p>
      </div>
    </main>
  );
};

export default NotFound;
