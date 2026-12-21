"use client";

import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { EASE_EDITORIAL, THEME } from "@/lib/motion";
import { useTheme } from "@/components/ThemeProvider";

export interface ThemeToggleProps {
  variant?: "navbar" | "mobile";
  className?: string;
}

export default function ThemeToggle({
  variant = "navbar",
  className,
}: ThemeToggleProps) {
  const { theme, toggleTheme, mounted } = useTheme();
  const shouldReduceMotion = useReducedMotion();

  const isDark = theme === "dark";
  const label = mounted
    ? isDark
      ? "Switch to Editorial Light theme"
      : "Switch to Swiss Industrial Dark theme"
    : "Toggle color theme";

  const icon = !mounted ? (
    <span className="inline-block w-4 h-4" aria-hidden="true" />
  ) : (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={isDark ? "sun" : "moon"}
        className="inline-flex items-center justify-center will-change-transform"
        initial={
          shouldReduceMotion
            ? { opacity: 1 }
            : { opacity: 0, rotate: -90, scale: 0.72 }
        }
        animate={{ opacity: 1, rotate: 0, scale: 1 }}
        exit={
          shouldReduceMotion
            ? { opacity: 1 }
            : { opacity: 0, rotate: 90, scale: 0.72 }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : { duration: THEME.crossfade * 0.65, ease: EASE_EDITORIAL }
        }
      >
        {isDark ? (
          <Sun className="w-4 h-4" strokeWidth={1.25} aria-hidden="true" />
        ) : (
          <Moon className="w-4 h-4" strokeWidth={1.25} aria-hidden="true" />
        )}
      </motion.span>
    </AnimatePresence>
  );

  if (variant === "mobile") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-pressed={mounted ? isDark : false}
        aria-label={label}
        title={label}
        className={`min-h-[44px] min-w-[44px] inline-flex items-center gap-2.5 px-3.5 py-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] active:scale-[0.98] transition-[background-color,color,border-color,transform] duration-200 ${
          className ?? ""
        }`.trim()}
      >
        <span>{mounted ? (isDark ? "DARK" : "LIGHT") : "THEME"}</span>
        {icon}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={mounted ? isDark : false}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] w-11 h-11 md:h-full md:w-12 border border-[var(--border-hairline)] md:border-y-0 md:border-r-0 md:border-l bg-[var(--bg-surface)] md:bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] active:scale-[0.98] transition-[background-color,color,transform] duration-200 ${
        className ?? ""
      }`.trim()}
    >
      {icon}
    </button>
  );
}
