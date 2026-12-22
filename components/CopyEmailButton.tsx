"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { EASE_OUT } from "@/lib/motion";

export interface CopyEmailButtonProps {
  email?: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}

const DEFAULT_EMAIL = "niloykumarmohonta@gmail.com";

/**
 * B6 Atmospheric Optical-Border email copy button with a smooth 2px-blur
 * AnimatePresence morph between idle and "Copied ✓" states plus live ARIA status.
 */
export default function CopyEmailButton({
  email = DEFAULT_EMAIL,
  label = "Copy Email",
  copiedLabel = "Copied",
  className = "",
}: CopyEmailButtonProps) {
  const shouldReduceMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setHasMounted(true);
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const reduceMotion = hasMounted && Boolean(shouldReduceMotion);

  const handleCopy = async () => {
    let didCopy = false;

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
        didCopy = true;
      }
    } catch {
      didCopy = false;
    }

    if (!didCopy && typeof document !== "undefined") {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = email;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        didCopy = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        didCopy = false;
      }
    }

    if (didCopy) {
      setCopied(true);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        setCopied(false);
      }, 2400);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        data-copy-email="true"
        data-copied={copied ? "true" : "false"}
        aria-label={
          copied
            ? `Email copied: ${email}`
            : `Copy email address ${email}`
        }
        className={`btn-optical min-h-[44px] px-4 sm:px-5 py-2.5 rounded-lg inline-flex items-center justify-center font-mono text-[12px] font-medium uppercase tracking-[0.07em] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${className}`.trim()}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={copied ? "copied" : "copy"}
            initial={
              reduceMotion
                ? { opacity: 1 }
                : { opacity: 0, filter: "blur(2px)", y: 2 }
            }
            animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
            exit={
              reduceMotion
                ? { opacity: 1 }
                : { opacity: 0, filter: "blur(2px)", y: -2 }
            }
            transition={
              reduceMotion ? { duration: 0 } : { duration: 0.2, ease: EASE_OUT }
            }
            className="inline-flex items-center gap-2 will-change-transform"
          >
            {copied ? (
              <>
                <Check
                  className="w-3.5 h-3.5 shrink-0 text-[var(--status-live)]"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span className="text-[var(--ink-primary)]">{copiedLabel}</span>
              </>
            ) : (
              <>
                <Copy
                  className="w-3.5 h-3.5 shrink-0"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </>
            )}
          </motion.span>
        </AnimatePresence>
      </button>

      <span className="sr-only" role="status" aria-live="polite">
        {copied ? `Email address ${email} copied to clipboard.` : ""}
      </span>
    </>
  );
}
