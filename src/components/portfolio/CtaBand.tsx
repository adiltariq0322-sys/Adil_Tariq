import { memo } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const CtaBand = memo(({ headline, sub }: { headline: string; sub: string }) => (
  <section className="relative px-5 sm:px-8 py-10 sm:py-14">
    <div className="max-w-6xl mx-auto border border-border bg-card/60 px-6 py-8 sm:px-10 sm:py-10 flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
      <div className="flex-1">
        <h2 className="font-heading font-bold text-xl sm:text-2xl lg:text-3xl text-foreground leading-tight">{headline}</h2>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground">{sub}</p>
      </div>
      <div className="flex flex-col sm:flex-row gap-3 shrink-0">
        <Button asChild size="lg" className="group min-h-12 rounded-sm font-heading font-semibold">
          <a href="/quote" target="_blank" rel="noopener noreferrer">Get Instant Pricing <ArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" /></a>
        </Button>
        <Button asChild size="lg" variant="outline" className="min-h-12 rounded-sm border-secondary/45 bg-background/40 text-foreground hover:bg-secondary/10 hover:text-secondary">
          <a href="#contact">Book a Private Consultation</a>
        </Button>
      </div>
    </div>
  </section>
));
CtaBand.displayName = "CtaBand";
export default CtaBand;
