import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck2, ShoppingBag, Wrench } from "lucide-react";

// Xeven lesson (2026-12-25): "Three Ways In" — let the buyer self-select
// by their situation instead of reading every service. Numbered cards,
// one clear next step each, same dual CTA labels as the rest of the site.
const ways = [
  {
    n: "01",
    icon: CalendarCheck2,
    title: "You run on appointments",
    desc: "Dental clinics, med spas and law firms: every missed call is a patient or client who books elsewhere. An AI receptionist answers, books and reminds — after hours too.",
    links: [
      { label: "AI receptionist for dental clinics", href: "/dental-answering-service" },
      { label: "AI receptionist for med spas", href: "/ai-receptionist-for-med-spas" },
      { label: "AI receptionist for law firms", href: "/ai-receptionist-for-law-firms" },
    ],
  },
  {
    n: "02",
    icon: Wrench,
    title: "Your team is on the job, not the phone",
    desc: "HVAC, plumbing and restaurants: calls arrive while your people are working. Overflow and after-hours answering plus missed-call text-back, so jobs stop leaking.",
    links: [
      { label: "AI receptionist for HVAC", href: "/ai-receptionist-for-hvac" },
      { label: "AI receptionist for plumbers", href: "/ai-receptionist-for-plumbers" },
      { label: "Restaurant website design", href: "/restaurant-website-design" },
    ],
  },
  {
    n: "03",
    icon: ShoppingBag,
    title: "You sell online and need leads followed up",
    desc: "Brands running ads or selling online: instant lead follow-up, AI search visibility and video ads — measured by bookings and sales, not clicks.",
    links: [
      { label: "AI lead follow-up", href: "/ai-lead-follow-up" },
      { label: "AI SEO / AI visibility", href: "/ai-seo" },
      { label: "AI UGC video ads", href: "/ai-ugc-video-ads" },
    ],
  },
];

const WaysIn = () => (
  <section aria-label="Ways to start" className="relative max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
    <p className="text-xs sm:text-sm font-heading font-semibold text-secondary">Start where you are</p>
    <h2 className="font-heading font-bold text-2xl sm:text-3xl md:text-4xl mt-2">Three ways in — pick yours</h2>
    <p className="text-muted-foreground mt-3 max-w-2xl leading-relaxed">
      No need to read every service. Find your situation, see a sample, then book a private consultation.
    </p>
    <div className="grid md:grid-cols-3 gap-4 sm:gap-5 mt-8">
      {ways.map((w) => (
        <article key={w.n} className="glass-card-hover rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between">
            <span className="font-heading font-bold text-secondary">{w.n}</span>
            <w.icon size={22} className="text-secondary" aria-hidden="true" />
          </div>
          <h3 className="font-heading font-bold text-lg sm:text-xl mt-4 leading-snug">{w.title}</h3>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mt-2">{w.desc}</p>
          <ul className="mt-4 space-y-1.5 text-sm">
            {w.links.map((l) => (
              <li key={l.href}>
                <Link to={l.href} className="text-secondary underline underline-offset-4 hover:opacity-80">{l.label}</Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-5 flex flex-wrap gap-2.5">
            <Link to="/contact" data-cta="book-consultation" className="btn-neon inline-flex items-center gap-1.5 text-sm font-heading font-semibold">
              Book a Private Consultation <ArrowRight size={14} />
            </Link>
            <Link to="/demo" target="_blank" rel="noopener noreferrer" data-cta="see-sample" className="inline-flex items-center rounded-md border border-secondary/40 px-4 py-2 text-sm font-heading font-semibold text-secondary hover:bg-secondary/10 transition-colors">
              See a Sample
            </Link>
          </div>
        </article>
      ))}
    </div>
  </section>
);

export default WaysIn;
