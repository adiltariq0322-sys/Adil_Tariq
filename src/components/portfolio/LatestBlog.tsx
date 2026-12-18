import { motion } from "framer-motion";
import { memo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays } from "lucide-react";
import { blogPosts } from "@/data/blog";

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

// Latest 3 posts by date (blogPosts is oldest-first in src/data/blog.ts).
const latest = [...blogPosts]
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, 3);

const LatestBlog = memo(() => (
  <section id="blog" className="section-padding relative scroll-mt-20">
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12 sm:mb-16"
      >
        <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-secondary mb-3 font-body">
          From the Blog
        </p>
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-heading font-bold text-foreground mb-4">
          Latest from the blog
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto px-2">
          Plain-English notes on AI agents, automation and getting found — written for
          small-business owners.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
        {latest.map((post, i) => (
          <motion.article
            key={post.slug}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="glass-card-hover p-6 sm:p-8 relative overflow-hidden flex flex-col"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-secondary/45 to-transparent" />
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <CalendarDays size={14} /> {formatDate(post.date)}
            </p>
            <h3 className="font-heading font-semibold text-base sm:text-lg text-foreground mt-3 mb-2 leading-snug">
              <Link to={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className="hover:text-secondary transition-colors">
                {post.title}
              </Link>
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed flex-1">
              {post.excerpt}
            </p>
            <Link
              to={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer"
              aria-label={`Read: ${post.title}`}
              className="inline-flex items-center gap-1.5 mt-5 text-xs sm:text-sm font-body text-primary hover:text-secondary transition-colors"
            >
              Read the post <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.article>
        ))}
      </div>

      <p className="text-center mt-10">
        <Link
          to="/blog" target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-heading font-semibold text-secondary hover:underline underline-offset-4"
        >
          Read the blog <ArrowRight className="w-4 h-4" />
        </Link>
      </p>
    </div>
  </section>
));

LatestBlog.displayName = "LatestBlog";
export default LatestBlog;
