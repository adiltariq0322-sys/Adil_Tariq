import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import portrait from "@/assets/adil-tariq-portrait.webp";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Masked line-rise: each headline phrase sits in an overflow-hidden
 * wrapper and rises into place. Initial opacity is 0.35 (never 0), so
 * the words are visible from the first frame; the pb/-mb pair keeps
 * descenders (g, p) from being clipped by the mask at rest.
 * Stagger budget: last element finishes by ~0.85s (< 900ms total).
 */
const MaskedLine = ({ children, delay, reduceMotion }: { children: React.ReactNode; delay: number; reduceMotion: boolean }) => (
  <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em]">
    <motion.span
      className="block will-change-transform"
      initial={reduceMotion ? false : { y: "68%", opacity: 0.35 }}
      animate={{ y: "0%", opacity: 1 }}
      transition={{ delay, duration: 0.55, ease: EASE }}
    >
      {children}
    </motion.span>
  </span>
);



const Hero = memo(() => {
  const isMobile = useIsMobile();
  const reduceMotion = useReducedMotion() ?? false;


  return (
    <section className="relative min-h-[100svh] flex items-center overflow-hidden border-b border-border/70">
      {/* Neuron network is the fixed page layer (AmbientGlow, mounted
          in Index) behind this section — the overlay here stays nearly
          transparent so the nodes/lines are clearly visible in the
          hero instead of being washed out by a cream gradient. */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 hero-grid" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/35" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-24 pb-14 sm:pt-32 sm:pb-20">
        <div className="grid md:grid-cols-[1.15fr_0.85fr] items-center gap-8 md:gap-10 lg:gap-20">
          <div className="text-left order-1">
            <motion.div
              className="flex items-center gap-3 mb-6 sm:mb-8"
              initial={reduceMotion ? false : { opacity: 0.35, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0, duration: 0.45, ease: EASE }}
            >
              <span className="h-px w-8 bg-secondary" />
              <p className="eyebrow text-secondary">
                Dental &amp; aesthetic clinics
              </p>
            </motion.div>

            <h1 className="max-w-3xl font-serif text-[2.7rem] sm:text-6xl lg:text-[4.4rem] xl:text-[4.9rem] font-medium leading-[1.08] tracking-normal text-foreground">
              <MaskedLine delay={0.05} reduceMotion={reduceMotion}>Every missed call,</MaskedLine>
              <MaskedLine delay={0.11} reduceMotion={reduceMotion}>answered. Every</MaskedLine>
              <MaskedLine delay={0.17} reduceMotion={reduceMotion}>
                patient, <span className="text-primary">booked</span>.
              </MaskedLine>
            </h1>

            <motion.p
              className="max-w-xl mt-6 sm:mt-8 text-base sm:text-lg font-body text-foreground/70 leading-relaxed"
              initial={reduceMotion ? false : { opacity: 0.35, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24, duration: 0.5, ease: EASE }}
            >
              A composed, always-available receptionist for dental and aesthetic clinics — every enquiry answered promptly and guided to a booked appointment.
            </motion.p>

            <motion.div
              className="mt-8 sm:mt-10 flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4"
              initial={reduceMotion ? false : { opacity: 0.35, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5, ease: EASE }}
            >
              <Button asChild size="lg" className="group min-h-14 px-8 text-base rounded-full font-heading font-bold shadow-elegant">
                <a href="/contact" data-cta="book-clinic-demo">
                  Request a Private Demo
                  <ArrowRight className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                </a>
              </Button>
              <Button asChild size="lg" variant="ghost" className="min-h-12 rounded-full text-muted-foreground underline underline-offset-4 hover:text-foreground">
                <a href="/demo" target="_blank" rel="noopener noreferrer" data-cta="see-sample">
                  View a Sample
                  <ArrowRight className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                </a>
              </Button>
            </motion.div>

            <motion.p
              className="mt-5 font-mono text-[11px] sm:text-xs tracking-wide text-muted-foreground"
              initial={reduceMotion ? false : { opacity: 0.35 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.36, duration: 0.45, ease: EASE }}
            >
              AI Receptionist — from $497 setup + $199/month.{" "}
              <a href="/quote?service=voice" data-cta="instant-pricing" className="text-secondary underline underline-offset-4 hover:opacity-80">
                View instant pricing
              </a>{" "}
              or{" "}
              <a href="/pricing" className="text-secondary underline underline-offset-4 hover:opacity-80">
                all published prices
              </a>
              .
            </motion.p>

            <motion.div
              className="grid grid-cols-3 gap-5 sm:gap-8 mt-10 sm:mt-12 pt-7 border-t border-border/70 max-w-2xl"
              initial={reduceMotion ? false : { opacity: 0.35, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.45, ease: EASE }}
            >
              {[
                ["3 years", "Founder experience"],
                ["5 clients", "Trusted by growing businesses"],
                ["24/7", "Agents answer & book"],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-3xl sm:text-4xl font-serif font-medium text-foreground">{label}</p>
                  <p className="eyebrow mt-2 text-muted-foreground">{value}</p>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div
            className="relative order-2 mx-auto md:mr-0 w-44 sm:w-64 md:w-full max-w-[390px] flex flex-col items-center sm:block"
            initial={reduceMotion ? false : { opacity: 0.35, x: isMobile ? 0 : 20, y: isMobile ? 12 : 0 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ delay: 0.12, duration: 0.55, ease: EASE }}
          >
            <div className="absolute -top-3 -left-3 w-12 h-12 border-t border-l border-primary/55" />
            <div className="absolute -bottom-3 -right-3 w-12 h-12 border-b border-r border-secondary/60" />
            <div className="relative aspect-[4/5] overflow-hidden border border-border bg-card shadow-elegant">
              <img
                src={portrait}
                alt="Adil Tariq — Founder, Xavan Solutions"
                width={800}
                height={1000}
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover object-top grayscale-[20%] transition-[filter] duration-700 hover:grayscale-0"
              />
            </div>
            <div className="relative mt-3 sm:mt-0 sm:absolute sm:left-3 sm:bottom-3 border border-border bg-background/95 px-4 py-2.5 shadow-elegant backdrop-blur-sm">
              <p className="text-xs text-muted-foreground">Adil Tariq · Founder</p>
              <p className="mt-1 flex items-center gap-2 text-xs sm:text-sm font-heading font-medium text-foreground">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                Now accepting new clients
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
});

Hero.displayName = "Hero";
export default Hero;
