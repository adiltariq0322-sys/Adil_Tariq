import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, CalendarDays, MessageSquare } from "lucide-react";
import Navbar from "@/components/portfolio/Navbar";
import Footer from "@/components/portfolio/Footer";
import ParticleField from "@/components/portfolio/ParticleField";
import { blogPosts, getPost } from "@/data/blog";

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const markdownComponents = {
  h2: ({ children }: { children?: React.ReactNode }) => (
    <h2 className="font-heading font-bold text-2xl sm:text-3xl mt-10 mb-4">{children}</h2>
  ),
  h3: ({ children }: { children?: React.ReactNode }) => (
    <h3 className="font-heading font-bold text-xl mt-8 mb-3">{children}</h3>
  ),
  p: ({ children }: { children?: React.ReactNode }) => (
    <p className="text-muted-foreground leading-relaxed my-4">{children}</p>
  ),
  ul: ({ children }: { children?: React.ReactNode }) => (
    <ul className="list-disc pl-6 my-4 space-y-2 text-muted-foreground leading-relaxed">{children}</ul>
  ),
  ol: ({ children }: { children?: React.ReactNode }) => (
    <ol className="list-decimal pl-6 my-4 space-y-2 text-muted-foreground leading-relaxed">{children}</ol>
  ),
  li: ({ children }: { children?: React.ReactNode }) => <li>{children}</li>,
  a: ({ href, children }: { href?: string; children?: React.ReactNode }) => {
    const sameTab = !href || href.startsWith("/") || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:");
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
};

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getPost(slug) : undefined;

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!post) return;
    const url = `https://xavansolutions.com/blog/${post.slug}`;
    document.title = `${post.title} | Xavan Solutions`;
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
    setOg("og:title", `${post.title} | Xavan Solutions`);
    setOg("og:description", post.excerpt);
    setOg("og:url", url);
    setOg("og:image", `https://xavansolutions.com${post.image}`);
    setMeta("twitter:title", `${post.title} | Xavan Solutions`);
    setMeta("twitter:description", post.excerpt);
    // GSC 2026-11-19: blog posts served the homepage canonical
    // (index.html), so Google filed them as "Alternate page with proper
    // canonical tag" and would not index them. Point it at the post URL.
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", url);
    else {
      const link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      link.setAttribute("href", url);
      document.head.appendChild(link);
    }
    // BeyondSEO 2026-12-04: posts carried only the homepage schema
    // (FAQPage/ProfessionalService from index.html) and no article
    // markup, so search/AI engines had no BlogPosting entity to cite.
    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.id = "blogposting-ld";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      datePublished: post.date,
      dateModified: post.date,
      image: `https://xavansolutions.com${post.image}`,
      mainEntityOfPage: url,
      author: {
        "@type": "Person",
        name: "Adil Tariq",
        url: "https://xavansolutions.com/",
      },
      publisher: {
        "@type": "Organization",
        name: "Xavan Solutions",
        url: "https://xavansolutions.com/",
      },
    });
    document.head.appendChild(ld);
    return () => {
      ld.remove();
    };
  }, [slug]);

  if (!post) {
    return (
      <div className="min-h-screen bg-background text-foreground font-body overflow-x-hidden">
        <ParticleField />
        <Navbar />
        <main className="relative z-10 max-w-3xl mx-auto px-4 md:px-8 pt-32 pb-20 text-center">
          <h1 className="font-heading font-bold text-3xl">Post not found</h1>
          <p className="text-muted-foreground mt-3">This blog post does not exist (yet).</p>
          <Link to="/blog" className="inline-flex items-center gap-2 mt-6 text-secondary font-heading font-semibold">
            <ArrowLeft size={16} /> Back to the blog
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body overflow-x-hidden">
      <ParticleField />
      <Navbar />
      <main className="relative z-10 max-w-3xl mx-auto px-4 md:px-8 pt-28 sm:pt-32 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-heading font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={16} /> Back to the blog
          </Link>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl mt-6 leading-tight">
            {post.title}
          </h1>
          <p className="flex items-center gap-2 text-sm text-muted-foreground mt-4">
            <CalendarDays size={15} /> {formatDate(post.date)} · Adil Tariq
          </p>
          <p className="text-lg text-muted-foreground leading-relaxed mt-6 border-l-2 border-secondary pl-4">
            {post.excerpt}
          </p>
          <img
            src={post.image}
            alt={post.title}
            width={post.imageWidth}
            height={post.imageHeight}
            className="w-full aspect-video object-cover rounded-2xl mt-8"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-8"
        >
          <ReactMarkdown components={markdownComponents}>{post.content}</ReactMarkdown>
        </motion.div>

        <div className="glass-card rounded-2xl p-6 sm:p-8 mt-14">
          <h2 className="font-heading font-bold text-xl flex items-center gap-2">
            <MessageSquare size={20} className="text-secondary" /> Want this for your business?
          </h2>
          <p className="text-muted-foreground mt-3 leading-relaxed">
            Our team builds AI voice receptionists, chat agents, business websites and
            workflow automation for distinguished businesses. Tell us what takes up your
            team&apos;s time — we&apos;ll show you what an AI system can take off their plate.
          </p>
          <div className="flex flex-wrap gap-3 mt-5">
            <Link
              to="/quote?service=voice"
              className="btn-neon inline-block text-sm font-heading font-semibold"
            >
              Get Instant Pricing
            </Link>
            <Link
              to="/demo"
              className="inline-flex items-center rounded-md border border-secondary/40 px-5 py-2.5 text-sm font-heading font-semibold text-secondary hover:bg-secondary/10 transition-colors"
            >
              Try the sample demo
            </Link>
            <Link
              to="/#contact"
              className="inline-flex items-center px-2 py-2.5 text-sm font-heading font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              Book a Private Consultation
            </Link>
          </div>
        </div>

        <section aria-label="Related posts" className="mt-14">
          <h2 className="font-heading font-bold text-xl sm:text-2xl">Related posts</h2>
          <ul className="mt-5 space-y-4">
            {blogPosts
              .filter((p) => p.slug !== post.slug)
              .map((p) => ({
                p,
                score: p.slug.split("-").filter((w) => w.length > 2 && post.slug.split("-").includes(w)).length,
              }))
              .sort((a, b) => b.score - a.score)
              .slice(0, 3)
              .map(({ p }) => p)
              .map((p) => (
                <li key={p.slug} className="border-t border-border pt-4">
                  <Link
                    to={`/blog/${p.slug}`}
                    className="font-heading font-semibold leading-snug hover:text-secondary transition-colors"
                  >
                    {p.title}
                  </Link>
                  <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{p.excerpt}</p>
                </li>
              ))}
          </ul>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default BlogPost;
