import { useState, memo } from "react";
import { motion } from "framer-motion";
import { Send, MessageCircle, Mail, MapPin, Loader2, Phone, Linkedin, CheckCircle2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const WHATSAPP_NUMBER = "923706710778";

type FormFields = "name" | "email" | "subject" | "message";

// Self-reported attribution (AI SEO measurement): optional, sent with the
// lead so AI-answer referrals are visible even when analytics undercounts.
export const HEAR_ABOUT_OPTIONS = [
  "ChatGPT",
  "Perplexity",
  "Google AI",
  "Google search",
  "LinkedIn",
  "Referral",
  "Other",
] as const;

const Contact = memo(() => {
  const [focused, setFocused] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<FormFields, string>>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [hearAbout, setHearAbout] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const validate = () => {
    const { name, email, subject, message } = formData;
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return false;
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email.trim())) {
      toast({ title: "Please enter a valid email address", variant: "destructive" });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const resp = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
          hearAbout: hearAbout || undefined,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || (data as any)?.error) {
        throw new Error((data as any)?.error || "Failed to send");
      }

      toast({ title: "✅ Thank you! We'll reply within 24 hours.", description: "Your message is on its way to Xavan Solutions." });
      setFormData({ name: "", email: "", subject: "", message: "" });
      setHearAbout("");
      setFocused(null);
      setSent(true);
      setTimeout(() => setSent(false), 6000);
    } catch (err) {
      console.error("Contact form error:", err);
      toast({
        title: "Couldn't send message",
        description: "Please try again or reach out on WhatsApp.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: FormFields, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const isFocusedOrFilled = (field: FormFields) =>
    focused === field || formData[field]?.length > 0;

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
              Tell us about your business — we'll show you a free working demo and a plan to bring in more customers. No obligation, and
              we'll reply within 24 hours.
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
                    <a href={item.href} target="_blank" rel="noopener noreferrer" className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors">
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
                href="/quote" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center rounded-md border border-secondary/40 px-5 py-2.5 text-sm sm:text-base font-heading font-semibold text-secondary hover:bg-secondary/10 transition-colors"
              >
                See instant pricing
              </a>
            </div>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="glass-card p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-5"
            onSubmit={handleSubmit}
          >
            {sent && (
              <div className="flex items-start gap-3 p-3 rounded-lg bg-neon-emerald/10 border border-neon-emerald/30">
                <CheckCircle2 className="w-5 h-5 text-neon-emerald shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">Thank you! We'll reply within 24 hours.</p>
                  <p className="text-xs text-muted-foreground">Your message has been delivered to Xavan Solutions.</p>
                </div>
              </div>
            )}

            {(["name", "email", "subject", "message"] as const).map((field) => (
              <div key={field} className="relative">
                <label
                  className={`absolute left-3 sm:left-4 transition-all duration-300 text-xs sm:text-sm pointer-events-none z-10 ${
                    isFocusedOrFilled(field)
                      ? "-top-2.5 text-[10px] sm:text-xs text-neon-emerald bg-card px-1.5 sm:px-2"
                      : "top-3 text-muted-foreground"
                  }`}
                >
                  {field.charAt(0).toUpperCase() + field.slice(1)}
                </label>
                {field === "message" ? (
                  <textarea
                    rows={4}
                    value={formData.message}
                    onChange={(e) => handleChange("message", e.target.value)}
                    onFocus={() => setFocused("message")}
                    onBlur={() => setFocused(null)}
                    maxLength={5000}
                    className="w-full bg-transparent border border-border rounded-lg px-3 sm:px-4 py-3 text-xs sm:text-sm text-foreground focus:border-neon-emerald focus:outline-none transition-colors duration-300 resize-none"
                  />
                ) : (
                  <input
                    type={field === "email" ? "email" : "text"}
                    value={formData[field]}
                    onChange={(e) => handleChange(field, e.target.value)}
                    onFocus={() => setFocused(field)}
                    onBlur={() => setFocused(null)}
                    maxLength={field === "email" ? 255 : field === "subject" ? 200 : 100}
                    className="w-full bg-transparent border border-border rounded-lg px-3 sm:px-4 py-3 text-xs sm:text-sm text-foreground focus:border-neon-emerald focus:outline-none transition-colors duration-300"
                  />
                )}
              </div>
            ))}
            <div>
              <label htmlFor="contact-hear-about" className="block text-xs sm:text-sm text-muted-foreground mb-2">
                How did you hear about us? <span className="text-muted-foreground/70">(optional)</span>
              </label>
              <select
                id="contact-hear-about"
                value={hearAbout}
                onChange={(e) => setHearAbout(e.target.value)}
                className="w-full bg-transparent border border-border rounded-lg px-3 sm:px-4 py-3 text-xs sm:text-sm text-foreground focus:border-neon-emerald focus:outline-none transition-colors duration-300 min-h-[44px]"
              >
                <option value="">Select one</option>
                {HEAR_ABOUT_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-neon w-full flex items-center justify-center gap-2 disabled:opacity-50 text-sm sm:text-base min-h-[44px]"
            >
              {isSubmitting ? (
                <><Loader2 size={16} className="animate-spin" /> Sending...</>
              ) : (
                <>Send Message <Send size={16} /></>
              )}
            </button>
          </motion.form>
        </div>
      </div>
    </section>
  );
});

Contact.displayName = "Contact";
export default Contact;
