import { memo } from "react";
import { motion } from "framer-motion";
import {
  GraduationCap,
  QrCode,
  Wallet,
  FileCheck2,
  LayoutDashboard,
  Users,
  BookOpen,
  CalendarClock,
  Megaphone,
  Languages,
  Smartphone,
  ArrowRight,
  ExternalLink,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Products — Xavan Solutions's own ready-to-use products (not client projects).
 * Add the next product to this array and the section grows with it.
 */
type ProductFeature = { icon: LucideIcon; title: string; desc: string };

type Product = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  features: ProductFeature[];
  pricing: string;
  pricingNote: string;
  badges: string[];
  demoUrl: string;
  demoLabel: string;
  icon: LucideIcon;
};

const products: Product[] = [
  {
    id: "smart-school-management-system",
    name: "XavenTech — Smart School Management System",
    tagline: "QR gate attendance, fees, results and a parent dashboard — no app for parents to install",
    description:
      "Built for growing schools still running on paper registers. Every student gets a QR card on admission; one scan at the gate marks attendance with the time, and the principal sees arrivals live. Parents open one link — no app install — and see their child's attendance, pending fee, result grade and daily homework diary. Live pilot at Azeem Inspiration Institute, Lahore — book a guided demo and see it with your own school's workflow.",
    features: [
      {
        icon: QrCode,
        title: "QR Gate Attendance",
        desc: "Scan the student's card at the gate — attendance marks itself, with check-in time. No register, no counting.",
      },
      {
        icon: Wallet,
        title: "Fees + WhatsApp Slips",
        desc: "Monthly bills generate automatically. Payment recorded → slip printed and sent to the guardian on WhatsApp. Defaulters one click away.",
      },
      {
        icon: FileCheck2,
        title: "Online Results & Admissions",
        desc: "Parents check results with roll number + date of birth. Admission form online — approval creates the student record and card.",
      },
      {
        icon: Users,
        title: "Parent Dashboard — No App Install",
        desc: "Parents open one link and see their child's attendance %, pending fee, latest grade, today's diary and upcoming events. Nothing to download, nothing to update.",
      },
      {
        icon: BookOpen,
        title: "Daily Diary & Homework",
        desc: "Teachers post each class's diary — subject and homework — and parents check it from home the same day.",
      },
      {
        icon: CalendarClock,
        title: "Leave Applications",
        desc: "Parents apply for leave from their phone; the school approves or rejects with a note, and approved leave marks itself in attendance.",
      },
      {
        icon: Megaphone,
        title: "Complaints, Events & Date Sheets",
        desc: "Private complaints and suggestions with school replies, plus sports days, parent meetings and exam date sheets — all in one place.",
      },
      {
        icon: LayoutDashboard,
        title: "Principal Dashboard",
        desc: "Total students, today's attendance, this month's fees and pending admissions — the whole school on one screen.",
      },
    ],
    pricing: "From Rs 2,999/month",
    pricingNote: "First month free for the first schools · setup includes data import, QR cards & training",
    badges: ["English + Urdu", "Parents need no app", "Live pilot in Lahore"],
    demoUrl: "/quote",
    demoLabel: "Book a Private Consultation",
    icon: GraduationCap,
  },
];

const Products = memo(() => (
  <section id="products" className="section-padding relative scroll-mt-20">
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12 sm:mb-16"
      >
        <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-secondary mb-3 font-body">Our Products</p>
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-heading font-bold text-foreground mb-4">
          Ready-to-use products, built by Xavan Solutions
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto px-2">
          Not just services — finished products your business can start using today — see a guided demo before you pay anything.
        </p>
      </motion.div>

      <div className="space-y-8">
        {products.map((product) => {
          const Icon = product.icon;
          return (
            <motion.article
              key={product.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6 }}
              className="glass-card-hover relative overflow-hidden"
            >
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-secondary/60 to-transparent" />
              <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
                {/* Copy + pricing + CTAs */}
                <div className="p-6 sm:p-10">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-md bg-muted border border-border flex items-center justify-center shrink-0">
                      <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-primary" aria-hidden="true" />
                    </div>
                    <span className="text-[10px] sm:text-[11px] tracking-wide uppercase px-2 py-1 rounded-sm bg-card/90 border border-primary/35 text-primary font-body">
                      Education SaaS · Live
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-2xl sm:text-3xl text-foreground leading-tight mb-3">
                    {product.name}
                  </h3>
                  <p className="text-base sm:text-lg text-secondary font-heading font-medium mb-4">{product.tagline}</p>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6">{product.description}</p>

                  <ul className="flex flex-wrap gap-2 mb-8" aria-label="Product highlights">
                    {product.badges.map((badge) => (
                      <li
                        key={badge}
                        className="inline-flex items-center gap-1.5 text-xs font-body text-muted-foreground border border-border rounded-sm px-2.5 py-1.5"
                      >
                        {badge === "English + Urdu" ? (
                          <Languages className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
                        ) : badge.startsWith("Parents") ? (
                          <Smartphone className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-secondary" aria-hidden="true" />
                        )}
                        {badge}
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-border/70 pt-6 mb-7">
                    <p className="font-heading font-bold text-xl sm:text-2xl text-foreground">{product.pricing}</p>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1">{product.pricingNote}</p>
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                    <Button asChild size="lg" className="group min-h-12 rounded-sm font-heading font-semibold">
                      <a href={product.demoUrl} {...(product.demoUrl.startsWith("https://") || product.demoUrl.startsWith("/demo") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                        {product.demoLabel}
                        <ExternalLink className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                      </a>
                    </Button>
                    <Button
                      asChild
                      size="lg"
                      variant="outline"
                      className="group min-h-12 rounded-sm border-secondary/45 bg-background/40 text-foreground hover:bg-secondary/10 hover:text-secondary"
                    >
                      <a href="/quote">
                        Get Started
                        <ArrowRight className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                      </a>
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-4">
                    Guided demo on a call — principal, parent and QR gate-scan views, with your questions answered live.
                  </p>
                </div>

                {/* Feature showcase panel (icon treatment, no screenshot) */}
                <div className="relative border-t lg:border-t-0 lg:border-l border-glass-border bg-gradient-to-br from-neon-emerald/15 via-neon-teal/10 to-transparent p-6 sm:p-10">
                  <div className="flex items-center gap-4 mb-7">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-md bg-background/60 border border-secondary/35 flex items-center justify-center shrink-0">
                      <QrCode className="w-9 h-9 sm:w-11 sm:h-11 text-secondary" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-heading font-semibold text-foreground">Gate par card scan</p>
                      <p className="text-sm text-muted-foreground">= attendance done, time ke saath</p>
                    </div>
                  </div>

                  <ul className="space-y-5">
                    {product.features.map((feature) => {
                      const FeatureIcon = feature.icon;
                      return (
                        <li key={feature.title} className="flex gap-4">
                          <div className="w-10 h-10 rounded-md bg-muted border border-border flex items-center justify-center shrink-0">
                            <FeatureIcon className="w-5 h-5 text-primary" aria-hidden="true" />
                          </div>
                          <div>
                            <h4 className="font-heading font-semibold text-sm sm:text-base text-foreground mb-1">
                              {feature.title}
                            </h4>
                            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  </section>
));

Products.displayName = "Products";
export default Products;
