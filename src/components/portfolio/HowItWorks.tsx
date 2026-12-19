import { memo } from "react";
import { motion } from "framer-motion";
import { SearchCheck, MonitorPlay, Rocket, TrendingUp, ArrowRight } from "lucide-react";

const steps = [
  { icon: SearchCheck, title: "1. We find the leak", desc: "A short call with our team about your business: where are customers finding you, where are calls or enquiries getting lost? One problem first, not a sales pitch for everything." },
  { icon: MonitorPlay, title: "2. You see a free demo", desc: "Our team crafts a bespoke working demo for your brand — receptionist, website or follow-up flow — so you judge the result before you pay anything." },
  { icon: Rocket, title: "3. We launch it for you", desc: "Signature done-for-you agency delivery: design, build, training on your prices and policies, secure cloud launch and ongoing support. You keep running your business; the system answers, books and follows up." },
  { icon: TrendingUp, title: "4. You watch it work", desc: "Calls answered, bookings taken, enquiries followed up — measured by data, with transparent published pricing and no long lock-in. An elevated presence, judged by results." },
];

const prices = [
  { name: "AI Receptionist", from: "from $497 setup + $199/mo", note: "Answers every call, books appointments, works after hours." },
  { name: "Business Website", from: "from $1,200", note: "Fast site built to turn visitors into calls and bookings." },
  { name: "Local SEO", from: "from $497/mo", note: "Get found on Google and in AI answers when customers search near you." },
];

const HowItWorks = memo(() => (
  <section id="how-it-works" className="section-padding relative scroll-mt-20">
    <div className="max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6 }} className="text-center mb-12 sm:mb-16">
        <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-secondary mb-3 font-body">How It Works</p>
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-heading font-bold text-foreground mb-4">A refined process, tailored to your brand</h2>
        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto px-2">You lead the business. Our team crafts, launches and supports the elevated system that brings customers in — and you see it working before any commitment.</p>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-14 sm:mb-20">
        {steps.map((s, i) => (
          <motion.div key={s.title} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.08 }} className="glass-card-hover p-6 sm:p-7">
            <s.icon className="w-7 h-7 text-primary mb-4" aria-hidden="true" />
            <h3 className="font-heading font-semibold text-base sm:text-lg text-foreground mb-2">{s.title}</h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }} className="text-center mb-8 sm:mb-10">
        <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-secondary mb-3 font-body">Published Pricing</p>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-heading font-bold text-foreground">Know the price before the call</h2>
      </motion.div>
      <div className="grid sm:grid-cols-3 gap-4 sm:gap-6">
        {prices.map((p, i) => (
          <motion.a key={p.name} href="/pricing" target="_blank" rel="noopener noreferrer" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.08 }} className="glass-card-hover p-6 sm:p-7 block group">
            <h3 className="font-heading font-semibold text-base sm:text-lg text-foreground">{p.name}</h3>
            <p className="mt-2 font-heading font-bold text-primary">{p.from}</p>
            <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">{p.note}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs sm:text-sm text-secondary">See all prices <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
          </motion.a>
        ))}
      </div>
    </div>
  </section>
));

HowItWorks.displayName = "HowItWorks";
export default HowItWorks;
