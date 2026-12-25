import { memo } from "react";
import { motion } from "framer-motion";
import { Quote, ExternalLink } from "lucide-react";
import { TESTIMONIALS } from "@/data/testimonials";

// Real client proof (2026-12-18): three testimonials published with each
// client's permission, wording approved by Adil. No star ratings, no
// Review schema — nothing invented.
const Testimonials = memo(() => (
  <section id="testimonials" className="section-padding relative scroll-mt-20">
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12 sm:mb-16"
      >
        <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-secondary mb-3 font-body">
          Client Words
        </p>
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-heading font-bold text-foreground mb-4">
          Real clients. Real words.
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto px-2">
          Real clients, in their own words — follow the links and judge the
          work yourself.
        </p>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {TESTIMONIALS.map((t, i) => (
          <motion.figure
            key={t.business}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="glass-card-hover p-6 sm:p-8 relative flex flex-col overflow-hidden"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-secondary/45 to-transparent" />
            <Quote className="w-6 h-6 sm:w-8 sm:h-8 text-secondary/30 mb-4" />
            <blockquote className="text-sm sm:text-base text-foreground/90 leading-relaxed mb-6 flex-1">
              &ldquo;{t.quote}&rdquo;
            </blockquote>
            {t.caseLine && (
              <p className="text-xs sm:text-sm text-muted-foreground border-t border-border/60 pt-4 mb-4">
                <span className="font-heading font-semibold text-secondary">The work: </span>{t.caseLine}
              </p>
            )}
            <figcaption>
              <p className="font-heading font-semibold text-sm sm:text-base text-foreground">
                {t.name}
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground mb-2">
                {t.business}
              </p>
              {t.href ? (
                <a
                  href={t.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${t.business} website (opens in a new tab)`}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-body text-secondary hover:underline underline-offset-4"
                >
                  {t.linkLabel} <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                t.note && (
                  <p className="text-xs sm:text-sm font-body text-secondary">
                    {t.note}
                  </p>
                )
              )}
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </div>
  </section>
));

Testimonials.displayName = "Testimonials";
export default Testimonials;
