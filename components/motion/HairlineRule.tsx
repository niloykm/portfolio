"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { EASE_EDITORIAL } from "@/lib/motion";

export interface HairlineRuleProps {
  className?: string;
  strong?: boolean;
  immediate?: boolean;
  delay?: number;
  duration?: number;
}

/**
 * Architectural 1px horizontal divider scaling from left origin.
 * Observes an unclipped outer container with a viewport-top failsafe.
 */
export default function HairlineRule({
  className,
  strong = false,
  immediate = false,
  delay = 0,
  duration = 0.85,
}: HairlineRuleProps) {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasMounted, setHasMounted] = useState(false);
  const [revealed, setRevealed] = useState(immediate);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const reduceMotion = hasMounted && Boolean(shouldReduceMotion);
  const isInView = useInView(containerRef, {
    once: true,
    amount: "some",
  });

  useEffect(() => {
    if (immediate || reduceMotion || isInView) {
      setRevealed(true);
    }
  }, [immediate, reduceMotion, isInView]);

  useEffect(() => {
    if (revealed || typeof window === "undefined") return;

    const checkViewportPosition = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (
        rect.top <= window.innerHeight + 60 &&
        (rect.height > 0 || rect.bottom <= window.innerHeight + 60)
      ) {
        setRevealed(true);
      }
    };

    checkViewportPosition();
    const rafId = window.requestAnimationFrame(checkViewportPosition);
    window.addEventListener("scroll", checkViewportPosition, { passive: true });
    window.addEventListener("resize", checkViewportPosition, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", checkViewportPosition);
      window.removeEventListener("resize", checkViewportPosition);
    };
  }, [revealed]);

  const shouldShow = revealed || immediate || reduceMotion || isInView;

  const borderClassName = strong
    ? "border-[var(--border-strong)]"
    : "border-[var(--border-hairline)]";

  const wrapperClassName = `w-full ${className ?? ""}`.trim();
  const ruleClassName = `w-full border-t ${borderClassName} will-change-transform`;

  return (
    <div ref={containerRef} aria-hidden="true" className={wrapperClassName}>
      <motion.div
        style={{ transformOrigin: "left center" }}
        className={ruleClassName}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: shouldShow ? 1 : 0 }}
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
    </div>
  );
}
