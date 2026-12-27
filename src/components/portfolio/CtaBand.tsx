import { memo } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

// One clear next step after every major section (CUBIG pattern, Adil
// 2026-12-25): the buyer never has to search for the button. Primary =
// book a consultation, secondary = see a sample, pricing stays a quiet
// text link. Same labels and hierarchy everywhere.
const CtaBand = memo(({ headline, sub }: { headline: string; sub: string }) => (
  <section className="relative px-5 sm:px-8 py-10 sm:py-14" aria-label="Next step">
    <div className="max-w-6xl mx-auto border border-border bg-card/60 px-6 py-8 sm:px-10 sm:py-10 flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
      <div className="flex-1">
        <h2 className="font-heading font-bold text-xl sm:text-2xl lg:text-3xl text-foreground leading-tight">{headline}</h2>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground">{sub}</p>
        <p className="mt-3 text-xs sm:text-sm text-muted-foreground">
          Tailored demo before any commitment · Published pricing · Reply within 24 hours
        </p>
      </div>
      <div className="flex flex-col gap-3 shrink-0">
        <div className="flex flex-col sm:flex-row gap-3">
          <Button asChild size="lg" className="group min-h-12 rounded-sm font-heading font-semibold">
            <a href="#contact" data-cta="book-consultation">Book a Private Consultation <ArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" /></a>
          </Button>
          <Button asChild size="lg" variant="outline" className="min-h-12 rounded-sm border-secondary/45 bg-background/40 text-foreground hover:bg-secondary/10 hover:text-secondary">
            <a href="/demo" target="_blank" rel="noopener noreferrer" data-cta="see-sample">See a Sample</a>
          </Button>
        </div>
        <a href="/quote" data-cta="instant-pricing" className="text-center text-xs sm:text-sm text-secondary underline underline-offset-4 hover:opacity-80">
          Or see instant pricing first
        </a>
      </div>
    </div>
  </section>
));
CtaBand.displayName = "CtaBand";
export default CtaBand;
