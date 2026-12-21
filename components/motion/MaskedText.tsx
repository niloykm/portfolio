"use client";

import { useCallback, useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { DURATION, EASE_EDITORIAL, STAGGER } from "@/lib/motion";

export interface MaskedTextProps {
  lines: ReactNode[];
  as?: "h1" | "h2" | "h3" | "p" | "div" | "span";
  id?: string;
  className?: string;
  lineClassName?: string;
  delay?: number;
  duration?: number;
  stagger?: number;
  immediate?: boolean;
}

/**
 * Line-by-line overflow-masked reveal rising from y: 110% to 0%.
 * Observes the unclipped outer container and includes a viewport-top failsafe
 * so headings already in or above the viewport reveal cleanly and never stall.
 */
export default function MaskedText({
  lines,
  as = "div",
  id,
  className,
  lineClassName,
  delay = 0,
  duration = DURATION.base,
  stagger = STAGGER.lines,
  immediate = false,
}: MaskedTextProps) {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLElement | null>(null);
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
  const setContainerRef = useCallback((node: HTMLElement | null) => {
    containerRef.current = node;
  }, []);
  const Tag: ElementType = as;

  return (
    <Tag ref={setContainerRef} id={id} className={className}>
      {lines.map((line, index) => {
        const maskClassName =
          "block overflow-hidden pb-[0.08em] -mb-[0.08em] pt-[0.04em] -mt-[0.04em] pr-[0.06em]";
        const innerClassName = `block will-change-transform ${
          lineClassName ?? ""
        }`.trim();

        return (
          <span key={index} className={maskClassName}>
            <motion.span
              className={innerClassName}
              initial={reduceMotion ? false : { opacity: 0, y: "100%" }}
              animate={
                shouldShow
                  ? { opacity: 1, y: "0%" }
                  : { opacity: 0, y: "100%" }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : {
                      duration,
                      delay: delay + index * stagger,
                      ease: EASE_EDITORIAL,
                    }
              }
            >
              {line}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}
