import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft, ArrowRight, CalendarDays, Check, ChevronRight, Clock3,
  Copy, ListTree, MessageSquare, RefreshCw, Share2,
} from "lucide-react";
import Navbar from "@/components/portfolio/Navbar";
import Footer from "@/components/portfolio/Footer";
import ParticleField from "@/components/portfolio/ParticleField";
import portrait from "@/assets/adil-tariq-portrait.webp";
import { blogPosts, getPost } from "@/data/blog";
import { blogSeoTitles, blogServiceCluster } from "@/data/blogClusters";

// Blog template (2026-12-25): BeingGuru skeleton (answer-first, question
// headings, table/checklist, last-updated, author box, share) + Xeven
// service CTA, plus TOC + FAQ that both lacked. Buyer never searches:
// Book a Private Consultation + See a Sample in sidebar, mid-article,
// end-of-article and author box. Existing posts need no changes —
// category/updated/answer/faq are optional in src/data/blog.ts, and a
// "## FAQ" section in the markdown is lifted into the FAQ accordion.

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric",
  });

const slugify = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");

const plainText = (node: React.ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("");
  if (node && typeof node === "object" && "props" in node)
    return plainText((node as { props: { children?: React.ReactNode } }).props.children);
  return "";
};

type Faq = { q: string; a: string };

// Lift a trailing "## FAQ ..." section (### question / answer paragraphs)
// out of the body so it renders once, as an accordion + FAQPage schema.
const extractFaq = (content: string): { body: string; faqs: Faq[] } => {
  const match = content.match(/\n##\s+(?:FAQ|Frequently asked questions)[^\n]*\n/i);
  if (!match || match.index === undefined) return { body: content, faqs: [] };
  const body = content.slice(0, match.index).trimEnd();
  const section = content.slice(match.index + match[0].length);
  const faqs: Faq[] = [];
  for (const part of section.split(/\n###\s+/).slice(1)) {
    const [q, ...rest] = part.split("\n");
    const a = rest.join("\n").trim();
    if (q?.trim() && a) faqs.push({ q: q.trim(), a });
  }
  return faqs.length ? { body, faqs } : { body: content, faqs: [] };
};

const markdownComponents = {
  h2: ({ children }: { children?: React.ReactNode }) => (
    <h2 id={slugify(plainText(children))} className="font-heading font-bold text-2xl sm:text-3xl mt-10 mb-4 scroll-mt-28">
      {children}
    </h2>
  ),
  h3: ({ children }: { children?: React.ReactNode }) => (
    <h3 id={slugify(plainText(children))} className="font-heading font-bold text-xl mt-8 mb-3 scroll-mt-28">
      {children}
    </h3>
  ),
  p: ({ children }: { children?: React.ReactNode }) => (
    <p className="text-muted-foreground leading-relaxed my-4">{children}</p>
  ),
  ul: ({ children, className }: { children?: React.ReactNode; className?: string }) => (
    <ul className={`${className?.includes("contains-task-list") ? "list-none pl-0" : "list-disc pl-6"} my-4 space-y-2 text-muted-foreground leading-relaxed`}>
      {children}
    </ul>
  ),
  ol: ({ children }: { children?: React.ReactNode }) => (
    <ol className="list-decimal pl-6 my-4 space-y-2 text-muted-foreground leading-relaxed">{children}</ol>
  ),
  li: ({ children, className }: { children?: React.ReactNode; className?: string }) =>
    className?.includes("task-list-item") ? (
      <li className="flex items-start gap-2.5">{children}</li>
    ) : (
      <li>{children}</li>
    ),
  input: ({ checked }: { checked?: boolean }) => (
    <span
      aria-hidden="true"
      className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border ${checked ? "border-secondary bg-secondary/20 text-secondary" : "border-secondary/50 text-transparent"}`}
    >
      <Check size={13} />
    </span>
  ),
  a: ({ href, children }: { href?: string; children?: React.ReactNode }) => {
    const sameTab = !href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || ((href.startsWith("/") || href.startsWith("https://xavansolutions.com/")) && !href.startsWith("/demo") && !href.startsWith("https://xavansolutions.com/demo"));
    return (
      <a
        href={href}
        {...(sameTab ? {} : { target: "_blank", rel: "noopener noreferrer" })}
        className="text-secondary underline underline-offset-4 hover:opacity-80"
      >
        {children}
      </a>
    );
  },
  strong: ({ children }: { children?: React.ReactNode }) => (
    <strong className="text-foreground font-semibold">{children}</strong>
  ),
  blockquote: ({ children }: { children?: React.ReactNode }) => (
    <blockquote className="border-l-2 border-secondary pl-4 my-6 text-muted-foreground italic">
      {children}
    </blockquote>
  ),
  table: ({ children }: { children?: React.ReactNode }) => (
    <div className="my-6 overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[480px] border-collapse text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }: { children?: React.ReactNode }) => (
    <thead className="bg-secondary/10 text-left">{children}</thead>
  ),
  th: ({ children }: { children?: React.ReactNode }) => (
    <th className="px-4 py-3 font-heading font-semibold text-foreground border-b border-border">{children}</th>
  ),
  td: ({ children }: { children?: React.ReactNode }) => (
    <td className="px-4 py-3 text-muted-foreground leading-relaxed border-b border-border/60 align-top">{children}</td>
  ),
  code: ({ children }: { children?: React.ReactNode }) => (
    <code className="rounded bg-secondary/10 px-1.5 py-0.5 text-[0.9em] text-foreground">{children}</code>
  ),
};

const CtaButtons = ({ stacked = false }: { stacked?: boolean }) => (
  <div className={`flex ${stacked ? "flex-col" : "flex-wrap"} gap-3`}>
    <Link to="/contact" data-cta="book-consultation" className="btn-neon inline-flex items-center justify-center gap-2 text-sm font-heading font-semibold">
      Book a Private Consultation <ArrowRight size={15} />
    </Link>
    <Link
      to="/demo" target="_blank" rel="noopener noreferrer"
      data-cta="see-sample"
      className="inline-flex items-center justify-center rounded-md border border-secondary/40 px-5 py-2.5 text-sm font-heading font-semibold text-secondary hover:bg-secondary/10 transition-colors"
    >
      See a Sample
    </Link>
  </div>
);

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getPost(slug) : undefined;
  const [copied, setCopied] = useState(false);

  const { body, faqs, toc, readMinutes, chunks } = useMemo(() => {
    if (!post) return { body: "", faqs: [] as Faq[], toc: [] as { id: string; text: string }[], readMinutes: 0, chunks: [] as string[] };
    const extracted = extractFaq(post.content);
    const allFaqs = [...(post.faq ?? []), ...extracted.faqs];
    const headings = [...extracted.body.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim());
    const tocItems = headings.map((text) => ({ id: slugify(text), text }));
    if (allFaqs.length) tocItems.push({ id: "faq", text: "Frequently asked questions" });
    const words = extracted.body.split(/\s+/).length;
    // Split at the middle H2 so an inline CTA can sit inside the article.
    const parts = extracted.body.split(/(?=^##\s+)/m);
    const mid = Math.max(1, Math.floor(parts.length / 2));
    return {
      body: extracted.body,
      faqs: allFaqs,
      toc: tocItems,
      readMinutes: Math.max(1, Math.round(words / 200)),
      chunks: parts.length > 2 ? [parts.slice(0, mid).join(""), parts.slice(mid).join("")] : [extracted.body],
    };
  }, [post]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!post) return;
    const url = `https://xavansolutions.com/blog/${post.slug}`;
    // Title tag = primary search phrase only (before the colon) so it
    // fits the SERP; the H1 keeps the full editorial title. Mirrors
    // scripts/prerender.mjs seoTitle().
    const seoTitle = `${blogSeoTitles[post.slug] ?? post.title.split(":")[0].trim()} | Xavan Solutions`;
    document.title = seoTitle;
    const setMeta = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    setMeta("description", post.excerpt);
    const setOg = (property: string, content: string) => {
      let el = document.querySelector(`meta[property="${property}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("property", property);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    setOg("og:title", seoTitle);
    setOg("og:description", post.excerpt);
    setOg("og:url", url);
    setOg("og:type", "article");
    setOg("og:image", `https://xavansolutions.com${post.image}`);
    setMeta("twitter:title", seoTitle);
    setMeta("twitter:description", post.excerpt);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", url);
    else {
      const link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      link.setAttribute("href", url);
      document.head.appendChild(link);
    }
    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.id = "blogposting-ld";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.date,
          dateModified: post.updated ?? post.date,
          image: `https://xavansolutions.com${post.image}`,
          mainEntityOfPage: url,
          author: { "@type": "Person", name: "Adil Tariq", url: "https://xavansolutions.com/" },
          publisher: { "@type": "Organization", name: "Xavan Solutions", url: "https://xavansolutions.com/" },
        },
        ...(faqs.length
          ? [{
              "@type": "FAQPage",
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "") },
              })),
            }]
          : []),
      ],
    });
    document.head.appendChild(ld);
    return () => { ld.remove(); };
  }, [post, faqs]);

  if (!post) {
    return (
      <div className="min-h-screen bg-background text-foreground font-body overflow-x-hidden">
        <ParticleField />
        <Navbar />
        <main className="relative z-10 max-w-3xl mx-auto px-4 md:px-8 pt-32 pb-20 text-center">
          <h1 className="font-heading font-bold text-3xl">Post not found</h1>
          <p className="text-muted-foreground mt-3">This blog post does not exist (yet).</p>
          <div className="mt-8 flex justify-center"><CtaButtons /></div>
          <Link to="/blog" className="inline-flex items-center gap-2 mt-6 text-secondary font-heading font-semibold">
            <ArrowLeft size={16} /> Back to the blog
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const url = `https://xavansolutions.com/blog/${post.slug}`;
  const shareLinks = [
    { label: "Share on X", href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(url)}` },
    { label: "Share on LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    { label: "Share on Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { label: "Share on WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}` },
  ];
  const related = blogPosts
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({ p, score: p.slug.split("-").filter((w) => w.length > 2 && post.slug.split("-").includes(w)).length }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ p }) => p);
  const idx = blogPosts.findIndex((p) => p.slug === post.slug);
  const prev = blogPosts[idx - 1];
  const next = blogPosts[idx + 1];

  const tocList = (
    <ol className="mt-3 space-y-2 text-sm">
      {toc.map((item, i) => (
        <li key={item.id}>
          <a href={`#${item.id}`} className="flex gap-2 text-muted-foreground hover:text-secondary transition-colors leading-snug">
            <span className="font-heading font-semibold text-secondary">{String(i + 1).padStart(2, "0")}</span>
            <span>{item.text}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="min-h-screen bg-background text-foreground font-body overflow-x-hidden">
      <ParticleField />
      <Navbar />
      <main className="relative z-10 max-w-6xl mx-auto px-4 md:px-8 pt-28 sm:pt-32 pb-20">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <Link to="/blog" className="hover:text-foreground transition-colors">Blog</Link>
            {post.category && (
              <>
                <ChevronRight size={14} aria-hidden="true" />
                <span>{post.category}</span>
              </>
            )}
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page" className="text-foreground line-clamp-1 max-w-[16rem] sm:max-w-md">{post.title}</span>
          </nav>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl mt-6 leading-tight max-w-4xl">{post.title}</h1>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground mt-4">
            <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} /> {formatDate(post.date)} · Adil Tariq</span>
            <span className="inline-flex items-center gap-1.5"><Clock3 size={15} /> {readMinutes} min read</span>
            {post.updated && post.updated !== post.date && (
              <span className="inline-flex items-center gap-1.5"><RefreshCw size={14} /> Last updated {formatDate(post.updated)}</span>
            )}
          </p>
          {/* Answer first: the conclusion before the detail (BeingGuru). */}
          <div className="glass-card rounded-2xl p-5 sm:p-6 mt-6 max-w-4xl border-l-2 border-l-secondary">
            <p className="text-xs font-heading font-semibold uppercase tracking-wider text-secondary">The short answer</p>
            <p className="text-base sm:text-lg text-foreground/90 leading-relaxed mt-2">{post.answer ?? post.excerpt}</p>
          </div>
          <img
            src={post.image}
            alt={post.title}
            width={post.imageWidth}
            height={post.imageHeight}
            className="w-full aspect-video object-cover rounded-2xl mt-8"
          />
        </motion.div>

        <div className="mt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12">
          <motion.article initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.15 }} className="min-w-0">
            {toc.length > 1 && (
              <details className="glass-card rounded-2xl p-5 lg:hidden">
                <summary className="flex cursor-pointer items-center gap-2 font-heading font-semibold">
                  <ListTree size={18} className="text-secondary" /> In this guide
                </summary>
                {tocList}
              </details>
            )}

            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>{chunks[0]}</ReactMarkdown>

            {chunks[1] && (
              <>
                <aside className="glass-card rounded-2xl p-6 my-10 border-l-2 border-l-secondary">
                  <h2 className="font-heading font-bold text-lg flex items-center gap-2">
                    <MessageSquare size={19} className="text-secondary" /> Want this working in your business?
                  </h2>
                  <p className="text-muted-foreground mt-2 leading-relaxed text-sm sm:text-base">
                    See a sample first, then judge a demo tailored to your prices, policies and booking rules — before any commitment.
                  </p>
                  <div className="mt-4"><CtaButtons /></div>
                </aside>
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>{chunks[1]}</ReactMarkdown>
              </>
            )}

            {faqs.length > 0 && (
              <section aria-label="Frequently asked questions" className="mt-12">
                <h2 id="faq" className="font-heading font-bold text-2xl sm:text-3xl scroll-mt-28">Frequently asked questions</h2>
                <div className="mt-5 space-y-3">
                  {faqs.map((f) => (
                    <details key={f.q} className="glass-card rounded-xl px-5 py-4">
                      <summary className="cursor-pointer font-heading font-semibold leading-snug">{f.q}</summary>
                      <div className="mt-2">
                        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>{f.a}</ReactMarkdown>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            )}

            <div className="flex flex-wrap items-center gap-2.5 mt-12 border-t border-border pt-6">
              <span className="inline-flex items-center gap-1.5 text-sm font-heading font-semibold mr-1">
                <Share2 size={15} className="text-secondary" /> Share
              </span>
              {shareLinks.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground hover:text-secondary hover:border-secondary/50 transition-colors"
                >
                  {s.label.replace("Share on ", "")}
                </a>
              ))}
              <button
                type="button"
                onClick={async () => {
                  try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard unavailable */ }
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground hover:text-secondary hover:border-secondary/50 transition-colors"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy link"}
              </button>
            </div>

            <div className="glass-card rounded-2xl p-6 sm:p-8 mt-8">
              <div className="flex flex-col sm:flex-row gap-5">
                <img src={portrait} alt="Adil Tariq — Founder, Xavan Solutions" width={800} height={1000} className="h-20 w-20 rounded-full object-cover object-top shrink-0" />
                <div>
                  <p className="text-xs font-heading font-semibold uppercase tracking-wider text-secondary">Written by</p>
                  <h2 className="font-heading font-bold text-xl mt-1">Adil Tariq</h2>
                  <p className="text-muted-foreground mt-2 leading-relaxed text-sm sm:text-base">
                    Founder of Xavan Solutions, a growing AI agency. Our team builds AI voice receptionists,
                    chat agents, signature websites and follow-up automation for distinguished businesses —
                    with published pricing and a tailored demo before any commitment. Founder credentials
                    include the Microsoft Azure Essentials Professional Certificate, Deloitte Data Analytics
                    (Forage) and Claude Code 101 (Claude Academy, December 2026).
                  </p>
                  <div className="mt-4"><CtaButtons /></div>
                </div>
              </div>
            </div>

            {(prev || next) && (
              <nav aria-label="More articles" className="grid sm:grid-cols-2 gap-4 mt-8">
                {prev && (
                  <Link to={`/blog/${prev.slug}`} className="glass-card rounded-xl p-5 hover:border-secondary/50 transition-colors">
                    <span className="text-xs font-heading font-semibold text-muted-foreground">Previous article</span>
                    <span className="block font-heading font-semibold leading-snug mt-1.5">{prev.title}</span>
                  </Link>
                )}
                {next && (
                  <Link to={`/blog/${next.slug}`} className="glass-card rounded-xl p-5 hover:border-secondary/50 transition-colors sm:text-right">
                    <span className="text-xs font-heading font-semibold text-muted-foreground">Next article</span>
                    <span className="block font-heading font-semibold leading-snug mt-1.5">{next.title}</span>
                  </Link>
                )}
              </nav>
            )}
          </motion.article>

          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-5">
              {toc.length > 1 && (
                <div className="glass-card rounded-2xl p-5">
                  <h2 className="flex items-center gap-2 font-heading font-semibold">
                    <ListTree size={18} className="text-secondary" /> In this guide
                  </h2>
                  {tocList}
                </div>
              )}
              <div className="glass-card rounded-2xl p-5 border-l-2 border-l-secondary">
                <h2 className="font-heading font-bold text-lg leading-snug">Never miss a customer call again</h2>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                  AI receptionists, chat agents and follow-up automation — published pricing, tailored demo first.
                </p>
                <div className="mt-4"><CtaButtons stacked /></div>
                <Link to="/pricing" className="inline-block mt-3 text-sm text-secondary underline underline-offset-4 hover:opacity-80">
                  See all published prices
                </Link>
                {blogServiceCluster[post.slug] && (
                  <Link to={blogServiceCluster[post.slug].href} className="block mt-2 text-sm text-secondary underline underline-offset-4 hover:opacity-80">
                    {blogServiceCluster[post.slug].label}
                  </Link>
                )}
              </div>
            </div>
          </aside>
        </div>

        <section aria-label="Related posts" className="mt-16">
          <h2 className="font-heading font-bold text-xl sm:text-2xl">Related posts</h2>
          <ul className="mt-5 grid sm:grid-cols-3 gap-4">
            {related.map((p) => (
              <li key={p.slug}>
                <Link to={`/blog/${p.slug}`} className="glass-card block rounded-xl p-5 h-full hover:border-secondary/50 transition-colors">
                  <span className="font-heading font-semibold leading-snug">{p.title}</span>
                  <span className="block text-sm text-muted-foreground mt-2 leading-relaxed line-clamp-3">{p.excerpt}</span>
                  <span className="block text-xs text-muted-foreground mt-3">{formatDate(p.date)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="glass-card rounded-2xl p-6 sm:p-8 mt-10 text-center">
            <h2 className="font-heading font-bold text-xl sm:text-2xl">Ready when you are — no searching needed</h2>
            <p className="text-muted-foreground mt-2">Free 15-minute call, reply within 24 hours.</p>
            <div className="mt-5 flex justify-center"><CtaButtons /></div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default BlogPost;
