"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { DURATION, EASE_EDITORIAL, STAGGER, VIEWPORT } from "@/lib/motion";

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
 * Renders immediately at rest after mount when reduced motion is active,
 * while keeping SSR and first client render DOM/initial styles identical.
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
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const reduceMotion = hasMounted && Boolean(shouldReduceMotion);
  const Tag = as;

  return (
    <Tag id={id} className={className}>
      {lines.map((line, index) => {
        const maskClassName =
          "block overflow-hidden pb-[0.08em] -mb-[0.08em] pt-[0.04em] -mt-[0.04em] pr-[0.06em]";
        const innerClassName = `block will-change-transform ${
          lineClassName ?? ""
        }`.trim();

        const motionProps = reduceMotion || immediate
          ? { animate: { y: "0%" } }
          : { whileInView: { y: "0%" }, viewport: VIEWPORT };

        return (
          <span key={index} className={maskClassName}>
            <motion.span
              className={innerClassName}
              initial={{ y: "110%" }}
              {...motionProps}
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
