"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { DURATION, EASE_EDITORIAL } from "@/lib/motion";

export default function NotFound() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="min-h-screen bg-[var(--bg-paper)] text-[var(--ink-primary)] flex items-center justify-center px-5 py-12 font-sans">
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : { duration: DURATION.fast, ease: EASE_EDITORIAL }
        }
        className="max-w-lg w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 md:p-10"
      >
        <div className="flex items-center justify-between pb-4 border-b border-[var(--border-hairline)] font-mono text-[12px] uppercase tracking-[0.08em]">
          <span className="text-[var(--ink-muted)]">STATUS / 404</span>
          <span className="text-[var(--accent)]">NOT FOUND</span>
        </div>

        <h1 className="mt-6 editorial-h2 font-normal text-[var(--ink-primary)]">
          Route Not Found
        </h1>

        <p className="mt-4 text-[clamp(0.9375rem,1vw,1rem)] leading-[1.6] text-[var(--ink-secondary)] max-w-[60ch]">
          The page you requested does not exist or has been moved within the
          portfolio index.
        </p>

        <div className="mt-8 pt-6 border-t border-[var(--border-hairline)]">
          <Link
            href="/"
            className="min-h-[44px] px-5 py-2.5 inline-flex items-center gap-2.5 bg-[var(--ink-primary)] text-[var(--bg-paper)] hover:bg-[var(--accent)] active:scale-[0.98] transition-[background-color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <ArrowLeft
              className="w-3.5 h-3.5 shrink-0"
              strokeWidth={1.25}
              aria-hidden="true"
            />
            <span>Return to Portfolio</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
