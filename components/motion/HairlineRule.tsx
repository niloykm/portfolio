"use client";

import { motion, useReducedMotion } from "motion/react";
import { EASE_EDITORIAL, VIEWPORT } from "@/lib/motion";

export interface HairlineRuleProps {
  className?: string;
  strong?: boolean;
  immediate?: boolean;
  delay?: number;
  duration?: number;
}

/**
 * Architectural 1px horizontal divider scaling from left origin.
 */
export default function HairlineRule({
  className,
  strong = false,
  immediate = false,
  delay = 0,
  duration = 0.85,
}: HairlineRuleProps) {
  const shouldReduceMotion = useReducedMotion();

  const borderClassName = strong
    ? "border-[var(--border-strong)]"
    : "border-[var(--border-hairline)]";

  const ruleClassName =
    `w-full border-t ${borderClassName} will-change-transform ${
      className ?? ""
    }`.trim();

  if (shouldReduceMotion) {
    return (
      <motion.div
        aria-hidden="true"
        style={{ transformOrigin: "left center" }}
        className={ruleClassName}
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0 }}
      />
    );
  }

  const targetProps = immediate
    ? { animate: { scaleX: 1 } }
    : { whileInView: { scaleX: 1 }, viewport: VIEWPORT };

  return (
    <motion.div
      aria-hidden="true"
      style={{ transformOrigin: "left center" }}
      className={ruleClassName}
      initial={{ scaleX: 0 }}
      {...targetProps}
      transition={{
        duration,
        delay,
        ease: EASE_EDITORIAL,
      }}
    />
  );
}
