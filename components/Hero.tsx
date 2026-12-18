"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Check, Copy } from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import InteractiveGridCanvas from "@/components/hero/InteractiveGridCanvas";
import { MaskedText } from "@/components/motion";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useDhakaTime } from "@/lib/useDhakaTime";

const CONTACT_EMAIL = "niloykumarmohonta@gmail.com";

export interface HeroProps {
  liveAppCount?: number;
}

export default function Hero({ liveAppCount = 19 }: HeroProps) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const { mounted, timeString } = useDhakaTime();

  const sectionRef = useRef<HTMLElement | null>(null);
  const coordRef = useRef<HTMLSpanElement | null>(null);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [copied, setCopied] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const line1X = useTransform(scrollYProgress, [0, 1], ["0%", "-6%"]);
  const line2X = useTransform(scrollYProgress, [0, 1], ["0%", "6%"]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.965]);
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.45]);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !coordRef.current) return;
      const rect = section.getBoundingClientRect();
      const x = Math.max(0, Math.round(event.clientX - rect.left));
      const y = Math.max(0, Math.round(event.clientY - rect.top));
      coordRef.current.textContent = `X: ${String(x).padStart(4, "0")} / Y: ${String(y).padStart(4, "0")}`;
    };

    const handlePointerLeave = () => {
      if (coordRef.current) {
        coordRef.current.textContent = "X: 0000 / Y: 0000";
      }
    };

    section.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    section.addEventListener("pointerleave", handlePointerLeave, {
      passive: true,
    });

    return () => {
      section.removeEventListener("pointermove", handlePointerMove);
      section.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const handleExploreWork = () => {
    scrollTo("#work", {
      immediate: Boolean(shouldReduceMotion),
      offset: -56,
    });
  };

  const handleCopyEmail = async () => {
    let didCopy = false;

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        didCopy = true;
      }
    } catch {
      didCopy = false;
    }

    if (!didCopy && typeof document !== "undefined") {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = CONTACT_EMAIL;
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
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = setTimeout(() => {
        setCopied(false);
      }, 2400);
    }
  };

  const reduceMotion = hasMounted && Boolean(shouldReduceMotion);
  const enableScrollKinetic = !reduceMotion;

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="relative overflow-x-hidden overflow-y-hidden bg-[var(--bg-paper)] text-[var(--ink-primary)] border-b border-[var(--border-hairline)] min-h-[calc(100svh-56px)] flex flex-col"
    >
      {/* 60fps Architectural Coordinate Matrix Background */}
      <InteractiveGridCanvas containerRef={sectionRef} className="z-0" />

      <motion.div
        data-hero-content="true"
        style={
          enableScrollKinetic
            ? { scale: heroScale, opacity: heroOpacity }
            : undefined
        }
        className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 py-5 md:py-7 lg:py-9 flex flex-col justify-between gap-6 lg:gap-8 origin-top will-change-transform"
      >
        {/* Top Telemetry Strip */}
        <div className="border-b border-[var(--border-hairline)] pb-3.5 md:pb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-mono text-[12px] uppercase tracking-[0.08em] tabular-nums">
          <div className="inline-flex items-center gap-2.5 min-w-0">
            <span
              className="inline-block h-2 w-2 rounded-full bg-[var(--accent)] shrink-0"
              aria-hidden="true"
            />
            <span className="text-[var(--ink-secondary)] truncate">
              AVAILABLE FOR FULL-STACK &amp; FRONTEND ROLES
            </span>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <span
              aria-label="Dhaka local time"
              className="text-[var(--ink-secondary)]"
            >
              DHAKA · {mounted && timeString ? timeString : "--:--:-- --"} GMT+6
            </span>

            <span
              ref={coordRef}
              aria-hidden="true"
              className="hidden lg:inline-flex items-center text-[var(--ink-muted)] pl-5 border-l border-[var(--border-hairline)] min-w-[172px] justify-end"
            >
              X: 0000 / Y: 0000
            </span>
          </div>
        </div>

        {/* Monumental Typographic Centerpiece */}
        <div className="my-auto py-4 md:py-6">
          <h1
            id="hero-heading"
            className="font-display font-bold uppercase text-[clamp(3.25rem,9.5vw,9rem)] leading-[0.88] tracking-[-0.045em] text-[var(--ink-primary)]"
          >
            <motion.span
              data-hero-line="1"
              className="block will-change-transform"
              style={enableScrollKinetic ? { x: line1X } : undefined}
            >
              <MaskedText as="span" immediate lines={["NILOY KUMAR"]} />
            </motion.span>
            <span className="sr-only"> </span>
            <motion.span
              data-hero-line="2"
              className="block will-change-transform mt-1 md:mt-2"
              style={enableScrollKinetic ? { x: line2X } : undefined}
            >
              <MaskedText
                as="span"
                immediate
                delay={0.07}
                lines={["MOHONTA"]}
              />
            </motion.span>
          </h1>

          <p className="mt-5 md:mt-7 font-serif italic text-[clamp(1.125rem,1.9vw,1.75rem)] leading-[1.32] tracking-[-0.01em] text-[var(--ink-secondary)] max-w-[46ch]">
            Full-Stack Software Engineer — architecting production SaaS,
            multi-tenant RBAC engines &amp; sub-1.5s web systems.
          </p>
        </div>

        {/* Compact Hairline Bottom Bar */}
        <div className="border-t border-[var(--border-hairline)] pt-4 md:pt-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="grid grid-cols-2 sm:inline-flex sm:flex-row items-stretch gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={handleExploreWork}
              className="min-h-[44px] sm:min-h-[48px] px-4 sm:px-6 py-2.5 inline-flex items-center justify-center gap-2 bg-[var(--ink-primary)] text-[var(--bg-paper)] hover:bg-[var(--accent)] active:scale-[0.98] transition-[background-color,color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
            >
              <span>Explore Work</span>
              <ArrowDown
                className="w-3.5 h-3.5 shrink-0"
                strokeWidth={1.25}
                aria-hidden="true"
              />
            </button>

            <a
              href="/niloy.pdf"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Resume PDF"
              className="min-h-[44px] sm:min-h-[48px] px-4 sm:px-5 py-2.5 inline-flex items-center justify-center gap-2 bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] active:scale-[0.98] transition-[background-color,color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
            >
              <span>Resume PDF</span>
              <ArrowUpRight
                className="w-3.5 h-3.5 shrink-0"
                strokeWidth={1.25}
                aria-hidden="true"
              />
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={
                copied
                  ? "Email copied: niloykumarmohonta@gmail.com"
                  : "Copy email address niloykumarmohonta@gmail.com"
              }
              className="col-span-2 sm:col-span-1 min-h-[44px] sm:min-h-[48px] px-5 py-2.5 inline-flex items-center justify-center gap-2 bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] active:scale-[0.98] transition-[background-color,color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
            >
              <span>{copied ? "Email Copied" : "Copy Email"}</span>
              {copied ? (
                <Check
                  className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]"
                  strokeWidth={1.25}
                  aria-hidden="true"
                />
              ) : (
                <Copy
                  className="w-3.5 h-3.5 shrink-0"
                  strokeWidth={1.25}
                  aria-hidden="true"
                />
              )}
            </button>
          </div>

          <span className="sr-only" role="status" aria-live="polite">
            {copied
              ? "Email address niloykumarmohonta@gmail.com copied to clipboard."
              : ""}
          </span>

          <p className="font-mono text-[12px] uppercase tracking-[0.08em] tabular-nums text-[var(--ink-secondary)] flex flex-wrap items-center gap-x-2.5 gap-y-1 xl:justify-end">
            <span>SCHOLARPASS</span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">
              ·
            </span>
            <span>
              TRIPBOOKING.AI{" "}
              <span className="text-[var(--ink-primary)]">3.2s→1.5s LCP</span>
            </span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">
              ·
            </span>
            <span className="text-[var(--ink-primary)]">
              {liveAppCount} LIVE APPS
            </span>
          </p>
        </div>
      </motion.div>
    </section>
  );
}
