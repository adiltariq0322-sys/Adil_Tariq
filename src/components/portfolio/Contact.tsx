import { memo } from "react";
import { motion } from "framer-motion";
import { MessageCircle, Mail, MapPin, Phone, Linkedin } from "lucide-react";
import { ClinicIntakeForm } from "@/components/portfolio/ClinicIntake";

const WHATSAPP_NUMBER = "923706710778";

// Frictionless clinic intake (2026-12-27): the old 5-field contact form
// asked for everything up front. Replaced by the 3-step, one-question
// ClinicIntakeForm — need, clinic size, contact last. Same form also
// mounts site-wide as a launcher in App.tsx, so every page has it.
const Contact = memo(() => {
  return (
    <section id="contact" className="section-padding relative scroll-mt-20">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 sm:mb-16"
        >
          <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-neon-emerald mb-3 font-body">Free 15-minute call · reply within 24 hours</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-heading font-bold neon-text shimmer-text">Book a Private Consultation</h2>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 sm:gap-10">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="space-y-6 sm:space-y-8"
          >
            <p className="text-xs sm:text-sm md:text-base text-muted-foreground leading-relaxed">
              Answer 3 quick questions — what your clinic needs, its size, then where to reply. No long form, no obligation, reply within 24 hours.
            </p>

            <div className="space-y-3 sm:space-y-4">
              {[
                { icon: Mail, label: "adil@xavansolutions.com", href: "mailto:adil@xavansolutions.com" },
                { icon: Phone, label: "+92 370 6710778", href: "tel:+923706710778" },
                { icon: Linkedin, label: "LinkedIn Profile", href: "https://www.linkedin.com/in/adil-tariq-ai/" },
                { icon: MessageCircle, label: "WhatsApp Available", href: `https://wa.me/${WHATSAPP_NUMBER}` },
                { icon: MapPin, label: "Available Worldwide", href: undefined },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3 sm:gap-4">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <item.icon className="w-4 h-4 sm:w-5 sm:h-5 text-neon-emerald" />
                  </div>
                  {item.href ? (
                    <a href={item.href} {...(item.href.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {item.label}
                    </a>
                  ) : (
                    <span className="text-xs sm:text-sm text-muted-foreground">{item.label}</span>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-neon inline-flex items-center gap-2 pulse-glow text-sm sm:text-base"
              >
                <MessageCircle size={18} /> Chat on WhatsApp
              </a>
              <a
                href="/quote"
                className="inline-flex items-center rounded-md border border-secondary/40 px-5 py-2.5 text-sm sm:text-base font-heading font-semibold text-secondary hover:bg-secondary/10 transition-colors"
              >
                See instant pricing
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="glass-card p-5 sm:p-6 md:p-8"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-neon-emerald font-semibold">Dental & aesthetic clinics</p>
            <h3 className="mt-1 mb-4 text-xl font-heading font-bold">Tell us in 3 taps</h3>
            <ClinicIntakeForm embedded />
          </motion.div>
        </div>
      </div>
    </section>
  );
});

Contact.displayName = "Contact";
export default Contact;
