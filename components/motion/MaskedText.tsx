"use client";

import type { ReactNode } from "react";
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
 * Renders immediately at rest when reduced motion is active.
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
  const Tag = as;

  return (
    <Tag id={id} className={className}>
      {lines.map((line, index) => {
        const maskClassName =
          "block overflow-hidden pb-[0.08em] -mb-[0.08em] pt-[0.04em] -mt-[0.04em] pr-[0.06em]";
        const innerClassName = `block will-change-transform ${
          lineClassName ?? ""
        }`.trim();

        if (shouldReduceMotion) {
          return (
            <span key={index} className={maskClassName}>
              <motion.span
                className={innerClassName}
                initial={{ y: "0%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0 }}
              >
                {line}
              </motion.span>
            </span>
          );
        }

        const motionProps = immediate
          ? { animate: { y: "0%" } }
          : { whileInView: { y: "0%" }, viewport: VIEWPORT };

        return (
          <span key={index} className={maskClassName}>
            <motion.span
              className={innerClassName}
              initial={{ y: "110%" }}
              {...motionProps}
              transition={{
                duration,
                delay: delay + index * stagger,
                ease: EASE_EDITORIAL,
              }}
            >
              {line}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}
