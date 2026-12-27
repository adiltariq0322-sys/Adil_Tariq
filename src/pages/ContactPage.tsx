import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Mail, MessageCircle } from "lucide-react";
import Navbar from "@/components/portfolio/Navbar";
import Footer from "@/components/portfolio/Footer";
import ParticleField from "@/components/portfolio/ParticleField";
import { ClinicIntakeForm } from "@/components/portfolio/ClinicIntake";

// /contact — its own search intent (DigiSkills SEO: one page per intent):
// "contact Xavan Solutions / book a clinic consultation". The homepage
// keeps its #contact section for on-page conversion; this page is the
// indexable, internally linked contact destination. Title/meta/canonical
// here must mirror the /contact entry in scripts/prerender.mjs.
export const CONTACT_TITLE = "Contact Xavan Solutions — Book a Clinic Consultation";
export const CONTACT_DESCRIPTION =
  "Contact Xavan Solutions in 3 taps: what your dental or aesthetic clinic needs, its size, then WhatsApp or email. Instant confirmation, free 15-minute call.";

const NEXT_STEPS = [
  "You get an instant confirmation and our team is notified immediately — no spam, no obligation.",
  "On a free 15-minute call we look at your clinic's missed calls, bookings and follow-up, then show a sample built around your services.",
  "You get the exact scope and final price in writing before you commit to anything.",
];

const EXPLORE: [string, string, string][] = [
  ["/dental-answering-service", "Dental answering service", "Calls answered and booked for dental clinics."],
  ["/ai-receptionist-for-med-spas", "AI receptionist for med spas", "Consult booking, reminders, after-hours cover."],
  ["/patient-reactivation", "Patient reactivation", "Bring back lapsed patients, honestly measured."],
  ["/pricing", "Pricing, published plainly", "Every starting price, in writing."],
  ["/demo", "See a sample", "Try the labelled sample demo first."],
];

const ContactPage = () => {
  useEffect(() => {
    document.title = CONTACT_TITLE;
    const setMeta = (selector: string, attr: string, content: string) => {
      document.querySelector(selector)?.setAttribute(attr, content);
    };
    setMeta('meta[name="description"]', "content", CONTACT_DESCRIPTION);
    setMeta('link[rel="canonical"]', "href", "https://xavansolutions.com/contact");
    setMeta('meta[property="og:title"]', "content", CONTACT_TITLE);
    setMeta('meta[property="og:description"]', "content", CONTACT_DESCRIPTION);
    setMeta('meta[property="og:url"]', "content", "https://xavansolutions.com/contact");
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground font-body overflow-x-hidden">
      <ParticleField />
      <Navbar />
      <main className="relative z-10 max-w-5xl mx-auto px-4 md:px-8 pt-28 sm:pt-32 pb-20">
        <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-neon-emerald font-body">Free 15-minute call · instant confirmation</p>
        <h1 className="mt-3 font-heading font-bold text-4xl sm:text-5xl leading-tight">Contact Xavan Solutions</h1>
        <p className="text-muted-foreground mt-5 leading-relaxed text-base sm:text-lg max-w-3xl">
          Dental and aesthetic clinics: tell us in 3 taps what your clinic needs most, how big it is,
          and where to reply — WhatsApp or email, asked last so the form takes about 20 seconds.
          Prefer direct contact? Email{" "}
          <a href="mailto:adil@xavansolutions.com" className="text-secondary hover:underline underline-offset-4">adil@xavansolutions.com</a>{" "}
          or message us on{" "}
          <a href="https://wa.me/923706710778" target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline underline-offset-4">WhatsApp</a>.
        </p>

        <div className="grid md:grid-cols-2 gap-8 mt-10 items-start">
          <section aria-label="Clinic intake form" className="glass-card p-5 sm:p-6 md:p-8">
            <p className="text-xs uppercase tracking-[0.2em] text-neon-emerald font-semibold">Dental &amp; aesthetic clinics</p>
            <h2 className="mt-1 mb-4 text-xl font-heading font-bold">Tell us in 3 taps</h2>
            <ClinicIntakeForm embedded />
          </section>

          <section aria-label="What happens next">
            <h2 className="font-heading font-bold text-2xl">What happens next</h2>
            <ul className="mt-4 space-y-3">
              {NEXT_STEPS.map((step) => (
                <li key={step} className="flex gap-3 text-muted-foreground leading-relaxed">
                  <CheckCircle2 size={18} className="text-secondary shrink-0 mt-1" /><span>{step}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 mt-6">
              <a href="https://wa.me/923706710778" target="_blank" rel="noopener noreferrer" className="btn-neon inline-flex items-center gap-2 min-h-[44px]">
                <MessageCircle size={18} /> Chat on WhatsApp
              </a>
              <a href="mailto:adil@xavansolutions.com" className="inline-flex items-center gap-2 min-h-[44px] rounded-md border border-secondary/40 px-5 font-heading font-semibold text-secondary hover:bg-secondary/10">
                <Mail size={18} /> Email us
              </a>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Xavan Solutions, Lahore, Pakistan — working remotely with clinics in the USA and worldwide.
            </p>
          </section>
        </div>

        <section aria-label="Explore before you contact us" className="mt-16">
          <h2 className="font-heading font-bold text-2xl sm:text-3xl">Explore before you contact us</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {EXPLORE.map(([href, label, blurb]) => (
              <Link key={href} to={href} className="glass-card rounded-2xl p-5 group">
                <span className="font-heading font-semibold flex items-center justify-between gap-2">
                  {label}<ArrowRight size={16} className="text-secondary transition-transform group-hover:translate-x-1" />
                </span>
                <span className="block text-sm text-muted-foreground mt-2">{blurb}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ContactPage;
