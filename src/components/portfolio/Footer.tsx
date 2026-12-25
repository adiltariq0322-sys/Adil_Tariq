import { memo } from "react";
import { motion } from "framer-motion";
import { Github, Linkedin } from "lucide-react";

const Footer = memo(() => (
  <footer className="border-t border-border/50 py-6 sm:py-8 md:py-10 px-4">
    <div className="max-w-6xl mx-auto flex flex-col items-center gap-4 sm:gap-6 md:flex-row md:justify-between">
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="font-heading font-bold text-lg neon-text"
      >
        Xavan Solutions
        <span className="block mt-1 max-w-md text-[10px] sm:text-xs font-body font-normal text-muted-foreground">Xavan Solutions is a growing AI agency founded and led by Adil Tariq, based in Lahore, Pakistan, serving distinguished businesses in the USA, Canada, Australia and worldwide remotely with AI receptionists and chat agents, business websites, and business automation.</span>
        <span className="block mt-2 max-w-md text-[10px] sm:text-xs font-body font-normal text-muted-foreground">
          5 No. Stop, Kahna Nau, Lahore, Pakistan · <a href="tel:+923706710778" className="hover:text-foreground transition-colors">+92 370 6710778</a> · <a href="mailto:adil@xavansolutions.com" className="hover:text-foreground transition-colors">adil@xavansolutions.com</a>
        </span>
      </motion.p>

      <div className="flex items-center gap-3 sm:gap-4">
        <a href="/quote" className="text-[10px] sm:text-xs text-muted-foreground hover:text-foreground transition-colors">
          Get Instant Pricing
        </a>
        <a href="/pricing" className="text-[10px] sm:text-xs text-muted-foreground hover:text-foreground transition-colors">
          Pricing
        </a>
        <a href="/blog" className="text-[10px] sm:text-xs text-muted-foreground hover:text-foreground transition-colors">
          Blog
        </a>
        <a href="https://clutch.co/profile/xavan-solutions" target="_blank" rel="noopener noreferrer" className="text-[10px] sm:text-xs text-muted-foreground hover:text-foreground transition-colors">
          Clutch
        </a>
        {[
          { icon: Linkedin, href: "https://www.linkedin.com/in/adil-tariq-ai/", label: "LinkedIn" },
          { icon: Github, href: "https://github.com/adiltariq234", label: "GitHub" },
        ].map((s) => (
          <a
            key={s.label}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-neon-emerald hover:border-neon-emerald/50 transition-all duration-300 active:scale-95"
            aria-label={s.label}
          >
            <s.icon size={16} />
          </a>
        ))}
      </div>

      <p className="text-[10px] sm:text-xs text-muted-foreground">
        © {new Date().getFullYear()} Xavan Solutions. All rights reserved.
      </p>
    </div>
    <nav aria-label="Services" className="max-w-6xl mx-auto mt-6 flex flex-wrap justify-center gap-x-4 gap-y-2">
      {[
        ["AI receptionist for growing brands", "/ai-receptionist-for-small-business"],
        ["AI receptionist cost", "/ai-receptionist-cost"],
        ["Missed call text back", "/missed-call-text-back"],
        ["AI lead follow-up", "/ai-lead-follow-up"],
        ["After-hours answering", "/after-hours-answering-service"],
        ["SEO for dentists", "/seo-for-dentists"],
        ["Dental answering service", "/dental-answering-service"],
        ["AI receptionist for plumbers", "/ai-receptionist-for-plumbers"],
        ["AI receptionist for HVAC", "/ai-receptionist-for-hvac"],
        ["Canada", "/ai-receptionist-canada"],
        ["Australia", "/ai-receptionist-australia"],
        ["Restaurant website design", "/restaurant-website-design"],
        ["Dental website design", "/dental-website-design"],
        ["AI UGC video ads", "/ai-ugc-video-ads"],
        ["Local SEO", "/local-seo"],
        ["AI SEO", "/ai-seo"],
        ["AI receptionist vs answering service", "/ai-receptionist-vs-answering-service"],
        ["AI receptionist for med spas", "/ai-receptionist-for-med-spas"],
        ["AI receptionist for law firms", "/ai-receptionist-for-law-firms"],
        ["Missed call calculator", "/missed-call-calculator"],
        ["Live demo", "/demo"],
        ["Integrations", "/integrations"],
        ["Bilingual AI receptionist", "/bilingual-ai-receptionist"],
        ["Case studies", "/case-studies"],
        ["Pricing", "/pricing"],
      ].map(([label, href]) => (
        <a key={href} href={href} className="text-[10px] sm:text-xs text-muted-foreground hover:text-foreground transition-colors">
          {label}
        </a>
      ))}
    </nav>
  </footer>
));

Footer.displayName = "Footer";
export default Footer;
