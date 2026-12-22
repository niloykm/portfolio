"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import {
  DURATION,
  EASE_OUT,
  STAGGER,
  useIsMobileViewport,
} from "@/lib/motion";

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
 * Line-by-line clip-path + translate reveal.
 * Observes the unclipped outer container with amount: "some" and a
 * viewport-top failsafe so headings never stall at opacity: 0.
 * Reduces vertical travel by ~40% on mobile (<768px).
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
  const isMobile = useIsMobileViewport();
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
  const hiddenY = isMobile ? "60%" : "100%";

  return (
    <Tag ref={setContainerRef} id={id} className={className}>
      {lines.map((line, index) => {
        const innerClassName = `block will-change-transform ${
          lineClassName ?? ""
        }`.trim();

        return (
          <span key={index} className="block overflow-hidden py-[0.04em]">
            <motion.span
              className={innerClassName}
              initial={
                reduceMotion
                  ? false
                  : {
                      opacity: 0,
                      y: hiddenY,
                      clipPath: "inset(0% 0% 100% 0%)",
                    }
              }
              animate={
                shouldShow
                  ? {
                      opacity: 1,
                      y: "0%",
                      clipPath: "inset(0% 0% 0% 0%)",
                    }
                  : {
                      opacity: 0,
                      y: hiddenY,
                      clipPath: "inset(0% 0% 100% 0%)",
                    }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : {
                      duration,
                      delay: delay + index * stagger,
                      ease: EASE_OUT,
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
