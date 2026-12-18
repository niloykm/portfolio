"use client";

import { useEffect, useState } from "react";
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
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const reduceMotion = hasMounted && Boolean(shouldReduceMotion);

  const borderClassName = strong
    ? "border-[var(--border-strong)]"
    : "border-[var(--border-hairline)]";

  const ruleClassName =
    `w-full border-t ${borderClassName} will-change-transform ${
      className ?? ""
    }`.trim();

  const targetProps = reduceMotion || immediate
    ? { animate: { scaleX: 1 } }
    : { whileInView: { scaleX: 1 }, viewport: VIEWPORT };

  return (
    <motion.div
      aria-hidden="true"
      style={{ transformOrigin: "left center" }}
      className={ruleClassName}
      initial={{ scaleX: 0 }}
      {...targetProps}
      transition={
        reduceMotion
          ? { duration: 0 }
          : {
              duration,
              delay,
              ease: EASE_EDITORIAL,
            }
      }
    />
  );
}
