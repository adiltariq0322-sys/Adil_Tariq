import { memo } from "react";
import { motion } from "framer-motion";
import { Github, Linkedin } from "lucide-react";
import serviceRegistry from "@/data/service-registry.json";

// Footer links come from the generated content registry (one entry in
// services.json = route + footer + industry grid), grouped so the buyer
// scans three short columns instead of one 25-link dump (2026-12-25 UX
// audit). Contact CTA sits at the top: the buyer never searches for it.
const GROUPS = ["Systems", "Industries", "Growth"] as const;
const COMPANY_LINKS: [string, string][] = [
  ["See a Sample", "/demo"],
  ["Case studies", "/case-studies"],
  ["Pricing", "/pricing"],
  ["Instant pricing", "/quote"],
  ["Missed call calculator", "/missed-call-calculator"],
  ["Integrations", "/integrations"],
  ["Bilingual AI receptionist", "/bilingual-ai-receptionist"],
  ["Blog", "/blog"],
  ["Contact", "/contact"],
];

const linkClass =
  "text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors";

const Footer = memo(() => (
  <footer className="border-t border-border/50 py-8 sm:py-10 px-4">
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="font-heading font-bold text-lg sm:text-xl">
          Ready when you are.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <a
            href="/contact"
            data-cta="book-consultation"
            className="min-h-11 inline-flex items-center rounded-sm bg-primary px-5 font-heading font-semibold text-sm text-primary-foreground"
          >
            Book a Private Consultation
          </a>
          <a
            href="/demo" target="_blank" rel="noopener noreferrer"
            data-cta="see-sample"
            className="min-h-11 inline-flex items-center rounded-sm border border-secondary/50 px-5 font-heading font-semibold text-sm text-foreground"
          >
            See a Sample
          </a>
        </div>
        <p className="text-xs text-muted-foreground">
          Free 15-minute call · reply within 24 hours ·{" "}
          <a href="mailto:adil@xavansolutions.com" className="hover:text-foreground transition-colors">
            adil@xavansolutions.com
          </a>
        </p>
      </div>

      <nav
        aria-label="Footer"
        className="mt-10 grid grid-cols-2 gap-8 sm:grid-cols-4"
      >
        {GROUPS.map((group) => (
          <div key={group}>
            <h3 className="font-heading font-semibold text-sm mb-3">{group}</h3>
            <ul className="space-y-2">
              {serviceRegistry
                .filter((p) => p.group === group)
                .map((p) => (
                  <li key={p.slug}>
                    <a href={`/${p.slug}`} className={linkClass}>
                      {p.label}
                    </a>
                  </li>
                ))}
            </ul>
          </div>
        ))}
        <div>
          <h3 className="font-heading font-semibold text-sm mb-3">Company</h3>
          <ul className="space-y-2">
            {COMPANY_LINKS.map(([label, href]) => (
              <li key={href}>
                <a href={href} {...(href === "/demo" ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={linkClass}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="mt-10 flex flex-col items-center gap-4 border-t border-border/50 pt-6 md:flex-row md:justify-between">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="font-heading font-bold text-lg neon-text text-center md:text-left"
        >
          Xavan Solutions
          <span className="block mt-1 max-w-md text-[10px] sm:text-xs font-body font-normal text-muted-foreground">
            Xavan Solutions is a growing AI agency founded and led by Adil Tariq, based in Lahore, Pakistan, serving distinguished businesses in the USA, Canada, Australia and worldwide remotely with AI receptionists and chat agents, business websites, and business automation.
          </span>
          <span className="block mt-2 max-w-md text-[10px] sm:text-xs font-body font-normal text-muted-foreground">
            5 No. Stop, Kahna Nau, Lahore, Pakistan ·{" "}
            <a href="tel:+923706710778" className="hover:text-foreground transition-colors">
              +92 370 6710778
            </a>{" "}
            ·{" "}
            <a href="mailto:adil@xavansolutions.com" className="hover:text-foreground transition-colors">
              adil@xavansolutions.com
            </a>
          </span>
        </motion.p>

        <div className="flex items-center gap-3 sm:gap-4">
          <a
            href="https://clutch.co/profile/xavan-solutions"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] sm:text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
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
    </div>
  </footer>
));

Footer.displayName = "Footer";
export default Footer;
