import { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, BookOpen } from "lucide-react";
import Navbar from "@/components/portfolio/Navbar";
import Footer from "@/components/portfolio/Footer";
import ParticleField from "@/components/portfolio/ParticleField";
import { blogPosts } from "@/data/blog";

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const Blog = () => {
  useEffect(() => {
    document.title = "Blog — AI, automation & practical guides | Xavan Solutions";
    const setMeta = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    setMeta(
      "description",
      "Plain-English notes on RAG chatbots, AI voice receptionists, WhatsApp agents and business automation — written for small-business owners."
    );
    const setOg = (property: string, content: string) => {
      let el = document.querySelector(`meta[property="${property}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("property", property);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    setOg("og:title", "Blog — AI, automation & practical guides | Xavan Solutions");
    setOg(
      "og:description",
      "Plain-English notes on RAG chatbots, AI voice receptionists, WhatsApp agents and business automation — written for small-business owners."
    );
    setOg("og:url", "https://xavansolutions.com/blog");
    setMeta("twitter:title", "Blog — AI, automation & practical guides | Xavan Solutions");
    // GSC 2026-11-19: /blog served the homepage canonical (index.html), so
    // Google filed it as "Alternate page with proper canonical tag" and
    // would not index it. Point the canonical at /blog itself.
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", "https://xavansolutions.com/blog");
    else {
      const link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      link.setAttribute("href", "https://xavansolutions.com/blog");
      document.head.appendChild(link);
    }
  }, []);

  return (
  <div className="min-h-screen bg-background text-foreground font-body overflow-x-hidden">
    <ParticleField />
    <Navbar />
    <main className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pt-28 sm:pt-32 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <p className="flex items-center gap-2 text-xs font-heading font-semibold uppercase tracking-widest text-secondary">
          <BookOpen size={14} /> Blog
        </p>
        <h1 className="font-heading font-bold text-4xl sm:text-5xl mt-3">
          AI, automation &amp; <span className="text-secondary">practical guides</span>
        </h1>
        <p className="text-muted-foreground mt-4 max-w-2xl leading-relaxed">
          Plain-English notes on RAG chatbots, AI voice receptionists, WhatsApp agents and
          business automation — written for small-business owners who want more customers,
          not more jargon.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6 mt-12">
        {blogPosts.map((post, i) => (
          <motion.article
            key={post.slug}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 * i, ease: "easeOut" }}
            className="glass-card rounded-2xl p-6 sm:p-8 flex flex-col"
          >
            <Link
              to={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer"
              className="block mb-6 overflow-hidden rounded-xl"
            >
              <img
                src={post.image}
                alt={post.title}
                loading="lazy"
                width={post.imageWidth}
                height={post.imageHeight}
                className="w-full aspect-video object-cover hover:scale-[1.02] transition-transform"
              />
            </Link>
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <CalendarDays size={14} /> {formatDate(post.date)}
            </p>
            <h2 className="font-heading font-bold text-xl sm:text-2xl mt-3 leading-snug">
              <Link to={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className="hover:text-secondary transition-colors">
                {post.title}
              </Link>
            </h2>
            <p className="text-muted-foreground mt-3 leading-relaxed flex-1">{post.excerpt}</p>
            <Link
              to={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-6 text-sm font-heading font-semibold text-secondary hover:gap-3 transition-all"
            >
              Read the post <ArrowRight size={16} />
            </Link>
          </motion.article>
        ))}
      </div>

      <div className="glass-card rounded-2xl p-6 sm:p-8 mt-12 flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="flex-1">
          <h2 className="font-heading font-bold text-xl">Get instant pricing for your business</h2>
          <p className="text-muted-foreground mt-2 leading-relaxed">
            Websites, AI agents and automation, priced up front. Answer a few questions and
            get your plan — no obligation.
          </p>
        </div>
        <Link
          to="/quote" target="_blank" rel="noopener noreferrer"
          className="btn-neon inline-flex items-center justify-center gap-2 text-sm font-heading font-semibold shrink-0"
        >
          See instant pricing <ArrowRight size={16} />
        </Link>
      </div>
    </main>
    <Footer />
  </div>
  );
};

export default Blog;
