import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AudioLines,
  Bot,
  CalendarClock,
  Globe,
  Search,
  Clapperboard,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";

/**
 * The six clinic services — single source of truth. The homepage section
 * and the dedicated /services page render this exact copy; edit here only.
 * One link per card, each to an existing service page (SEO pages remain).
 */
export interface ClinicService {
  number: string;
  icon: LucideIcon;
  title: string;
  desc: string;
  href: string;
}

export const CLINIC_SERVICES: ClinicService[] = [
  {
    number: "01",
    icon: AudioLines,
    title: "AI Voice Reception & Intelligent Booking",
    desc: "A composed voice presence for your clinic — every call received with care, every appointment secured in your calendar, around the clock.",
    href: "/dental-answering-service",
  },
  {
    number: "02",
    icon: Bot,
    title: "Conversational Patient Engagement",
    desc: "Thoughtful, immediate responses across your website and WhatsApp, in your clinic's own voice — with a seamless human hand-off whenever it matters.",
    href: "/ai-lead-follow-up",
  },
  {
    number: "03",
    icon: CalendarClock,
    title: "Patient Reactivation Systems",
    desc: "A considered programme that reawakens dormant patients and unscheduled treatment plans, returning quiet lists to a full diary.",
    href: "/patient-reactivation",
  },
  {
    number: "04",
    icon: Globe,
    title: "Conversion-Focused Clinic Websites",
    desc: "A refined digital presence that presents your clinic with authority and quietly converts discerning visitors into enquiries.",
    href: "/dental-website-design",
  },
  {
    number: "05",
    icon: Search,
    title: "Local Visibility & AI Search Presence",
    desc: "Prominence where patients now look first — Google Maps, local discovery and AI answers — measured with clarity and reported with candour.",
    href: "/seo-for-dentists",
  },
  {
    number: "06",
    icon: Clapperboard,
    title: "Growth Content & Video Studio",
    desc: "Short-form film and social content produced to an exacting standard, and judged on enquiries generated — never on views alone.",
    href: "/ai-ugc-video-ads",
  },
];

export const ALSO_AVAILABLE = ["Workflow Automation", "Systems Integration", "Mobile Applications"] as const;

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const ServiceCard = ({ service, index }: { service: ClinicService; index: number }) => {
  const reduceMotion = useReducedMotion();
  const Icon = service.icon;
  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.52, delay: Math.min(index, 5) * 0.06, ease: EASE }}
      className="glass-card-hover group relative flex flex-col overflow-hidden p-6 sm:p-8"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-secondary/45 to-transparent" aria-hidden="true" />
      <div className="mb-5 flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-md border border-border bg-muted transition-colors duration-300 group-hover:border-secondary/40 sm:h-14 sm:w-14">
          <Icon className="h-6 w-6 text-primary transition-colors duration-300 group-hover:text-secondary sm:h-7 sm:w-7" aria-hidden="true" />
        </div>
        <span className="font-mono text-sm tracking-[0.2em] text-muted-foreground" aria-hidden="true">
          {service.number}
        </span>
      </div>
      <h3 className="font-heading text-base font-semibold text-foreground sm:text-lg">{service.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{service.desc}</p>
      <a
        href={service.href}
        aria-label={`Learn more about ${service.title}`}
        className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 font-body text-sm font-medium text-primary transition-colors hover:text-secondary"
      >
        Learn more
        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
      </a>
    </motion.article>
  );
};

/**
 * Shared services block. `headingLevel` is "h2" on the homepage and "h1"
 * on /services — copy is identical either way.
 */
const Services = memo(({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) => {
  const Heading = headingLevel;
  return (
    <section id="services" className="section-padding relative scroll-mt-20" aria-label="Services">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center sm:mb-12">
          <p className="eyebrow mb-3 text-secondary">Services</p>
          <Heading className="mb-4 font-heading text-2xl font-bold text-foreground sm:text-3xl md:text-4xl lg:text-5xl">
            Six systems. One standard.
          </Heading>
          <p className="mx-auto max-w-2xl px-2 text-sm text-muted-foreground sm:text-base">
            One priority at a time. Each system is designed, built and supported by our team for
            distinguished businesses in the USA, Canada, Australia and worldwide.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {CLINIC_SERVICES.map((service, i) => (
            <ServiceCard key={service.number} service={service} index={i} />
          ))}
        </div>

        <p className="mt-8 text-center font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground sm:text-xs">
          Also available — {ALSO_AVAILABLE.join(" · ")}
        </p>

        <div className="mt-10 text-center">
          <a
            href="/contact"
            data-cta="services-private-demo"
            className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-primary px-8 font-heading text-base font-bold text-primary-foreground shadow-elegant transition-transform duration-200 hover:-translate-y-0.5"
          >
            Request a Private Demo
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
});

Services.displayName = "Services";
export default Services;
