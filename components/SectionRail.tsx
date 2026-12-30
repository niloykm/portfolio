"use client";

import type { ReactNode, RefObject } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import {
  ARROW_NUDGE_X_SM,
  PRESS_VARIANTS,
  SPRING_TACTILE,
  useCanHover,
  useReducedMotionSafe,
} from "@/lib/motion";

export interface SectionRailProps {
  index: "01" | "02" | "03";
  label: string;
  sectionRef: RefObject<HTMLElement | null>;
  meta?: string;
  description?: string;
  footer?: ReactNode;
  hideMobileFooter?: boolean;
}

const RAIL_SECTIONS = [
  { index: "01", label: "Work", href: "#work" },
  { index: "02", label: "Career Ledger", href: "#about" },
  { index: "03", label: "Capabilities", href: "#services" },
  { index: "04", label: "Contact", href: "#contact" },
] as const;

/**
 * Sticky left architectural rail for Sections 01-03 on desktop (lg:col-span-3),
 * displaying a continuous scroll-linked vertical progress bar for the current
 * section and crisp jump navigation. Collapses into a compact eyebrow on mobile.
 */
export default function SectionRail({
  index,
  label,
  sectionRef,
  meta,
  description,
  footer,
  hideMobileFooter = false,
}: SectionRailProps) {
  const reduceMotion = useReducedMotionSafe();
  const canHover = useCanHover();
  const { scrollTo } = useSmoothScroll();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 75%", "end 70%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <aside
      aria-label={`${label} section index`}
      data-section-rail={index}
      className="lg:col-span-3 lg:sticky lg:top-24 self-start"
    >
      {/* Mobile / Tablet compact eyebrow */}
      <div className="flex flex-wrap items-center justify-between gap-2 lg:block">
        <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] tabular-nums">
          <span className="text-[var(--accent)] font-medium">{index}</span>
          <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">
            /
          </span>
          <span>{label}</span>
        </p>

        {meta && (
          <p className="lg:hidden font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums">
            {meta}
          </p>
        )}
      </div>

      {/* Desktop sticky architectural index + scroll-linked progress spine */}
      <div className="hidden lg:block mt-5 pl-4 relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-1 bottom-1 w-px bg-[var(--border-hairline)]"
        />
        <motion.div
          aria-hidden="true"
          data-rail-progress={index}
          style={{ scaleY: reduceMotion ? 1 : smoothProgress }}
          className="pointer-events-none absolute left-0 top-1 bottom-1 w-[2px] -ml-[0.5px] origin-top bg-[var(--accent)] will-change-transform"
        />

        {meta && (
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums">
            {meta}
          </p>
        )}

        {description && (
          <p className="mt-2.5 text-[0.875rem] leading-[1.55] text-[var(--ink-secondary)] max-w-[26ch]">
            {description}
          </p>
        )}

        <nav aria-label="Section jump links" className="mt-6">
          <ul className="space-y-1">
            {RAIL_SECTIONS.map((item) => {
              const isActive = item.index === index;
              return (
                <li key={item.index}>
                  <motion.a
                    href={item.href}
                    variants={PRESS_VARIANTS}
                    initial="rest"
                    animate="rest"
                    whileHover={canHover && !reduceMotion ? "hover" : undefined}
                    whileTap={reduceMotion ? undefined : "tap"}
                    transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                    onClick={(e) => {
                      e.preventDefault();
                      if (typeof window !== "undefined") {
                        window.history.replaceState(null, "", item.href);
                      }
                      scrollTo(item.href, { immediate: reduceMotion });
                    }}
                    aria-current={isActive ? "location" : undefined}
                    className={`group min-h-[34px] inline-flex items-center gap-2.5 rounded-sm font-mono text-[11px] uppercase tracking-[0.08em] transition-colors duration-micro ease-ui focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform ${
                      isActive
                        ? "text-[var(--ink-primary)] font-medium"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <span
                      className={`tabular-nums transition-colors duration-micro ease-ui ${
                        isActive
                          ? "text-[var(--accent)]"
                          : "text-[var(--ink-muted)] group-hover:text-[var(--accent)]"
                      }`}
                    >
                      {item.index}
                    </span>
                    <motion.span
                      variants={ARROW_NUDGE_X_SM}
                      className="inline-block will-change-transform"
                    >
                      {item.label}
                    </motion.span>
                  </motion.a>
                </li>
              );
            })}
          </ul>
        </nav>

        {footer && <div className="mt-6">{footer}</div>}
      </div>

      {/* Mobile optional footer action (e.g., Download CV) */}
      {footer && !hideMobileFooter && (
        <div className="mt-4 lg:hidden">{footer}</div>
      )}
    </aside>
  );
}
