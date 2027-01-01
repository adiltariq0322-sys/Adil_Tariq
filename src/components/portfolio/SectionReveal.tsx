import { memo, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface SectionRevealProps {
  children: ReactNode;
  className?: string;
  /**
   * Kept for call-site compatibility. All variants now resolve to the same
   * calm reveal (small rise, no blur, no scale, no long slide) \u2014 the old
   * scroll-linked blur/scale variants caused jank and smeared text.
   */
  variant?: "fade-up" | "scale" | "slide-left" | "slide-right" | "blur";
  /** Optional extra delay in seconds; clamped so stagger stays <= 80ms. */
  delay?: number;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * SectionReveal \u2014 one-shot whileInView reveal.
 * Transform + opacity only: y 20px, 520ms, ease [0.22, 1, 0.36, 1].
 * Fires once, slightly before the section is fully in view, and renders
 * statically under prefers-reduced-motion.
 */
const SectionReveal = memo(({ children, className = "", delay = 0 }: SectionRevealProps) => {
  const reduceMotion = useReducedMotion();
  const clampedDelay = Math.min(Math.max(delay, 0), 0.08);

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.52, delay: clampedDelay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
});

SectionReveal.displayName = "SectionReveal";
export default SectionReveal;
