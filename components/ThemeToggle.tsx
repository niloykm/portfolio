"use client";

import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  DURATION,
  EASE_EDITORIAL,
  SPRING_TACTILE,
  TAP_SCALE,
  useReducedMotionSafe,
} from "@/lib/motion";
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
  const reduceMotion = useReducedMotionSafe();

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
          reduceMotion
            ? { opacity: 1 }
            : { opacity: 0, rotate: -90, scale: 0.72 }
        }
        animate={{ opacity: 1, rotate: 0, scale: 1 }}
        exit={
          reduceMotion
            ? { opacity: 1 }
            : { opacity: 0, rotate: 90, scale: 0.72 }
        }
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: DURATION.fast, ease: EASE_EDITORIAL }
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
      <motion.button
        type="button"
        onClick={toggleTheme}
        whileTap={reduceMotion ? undefined : { scale: TAP_SCALE.default }}
        transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
        aria-pressed={mounted ? isDark : false}
        aria-label={label}
        title={label}
        className={`min-h-[44px] min-w-[44px] inline-flex items-center gap-2.5 px-3.5 py-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] transition-[background-color,color,border-color] duration-micro ease-ui focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform ${
          className ?? ""
        }`.trim()}
      >
        <span>{mounted ? (isDark ? "DARK" : "LIGHT") : "THEME"}</span>
        {icon}
      </motion.button>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      whileTap={reduceMotion ? undefined : { scale: TAP_SCALE.icon }}
      transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
      aria-pressed={mounted ? isDark : false}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] w-11 h-11 md:min-w-[36px] md:min-h-[36px] md:w-9 md:h-9 rounded-lg btn-optical focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform ${
        className ?? ""
      }`.trim()}
    >
      {icon}
    </motion.button>
  );
}
