"use client";

import { useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import CopyEmailButton from "@/components/CopyEmailButton";
import HeroShowcaseStack from "@/components/hero/HeroShowcaseStack";
import InteractiveGridCanvas from "@/components/hero/InteractiveGridCanvas";
import { MaskedText } from "@/components/motion";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import type { Project } from "@/data/projects";
import {
  ARROW_NUDGE_X,
  ARROW_NUDGE_Y_DOWN,
  DURATION,
  EASE_OUT,
  PRESS_VARIANTS,
  SPRING_TACTILE,
  STAGGER,
  useCanHover,
  useReducedMotionSafe,
} from "@/lib/motion";
import { useDhakaTime } from "@/lib/useDhakaTime";
import { getPublicProjects } from "@/lib/projects";

export interface HeroProps {
  liveAppCount?: number;
  featuredProjects?: Project[];
  onOpenTeardown?: (project: Project) => void;
}

export default function Hero({
  liveAppCount,
  featuredProjects = [],
  onOpenTeardown,
}: HeroProps) {
  const resolvedLiveAppCount = liveAppCount ?? getPublicProjects().length;
  const reduceMotion = useReducedMotionSafe();
  const canHover = useCanHover();
  const { scrollTo } = useSmoothScroll();
  const { mounted, timeString } = useDhakaTime();

  const sectionRef = useRef<HTMLElement | null>(null);

  const handleExploreWork = () => {
    scrollTo("#work", {
      immediate: reduceMotion,
    });
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="relative overflow-x-clip bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-b border-[var(--border-hairline)] lg:min-h-[calc(100svh-56px)] flex flex-col scroll-mt-14"
    >
      {/* Pointer-reactive dot matrix + subtle ambient glow */}
      <InteractiveGridCanvas containerRef={sectionRef} className="z-0" />

      <div
        data-hero-content="true"
        className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-5 md:px-10 lg:px-14 py-5 sm:py-7 md:py-8 lg:py-10 flex flex-col justify-between gap-6 sm:gap-8 lg:gap-10"
      >
        {/* Top Telemetry Strip */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: DURATION.drawer, ease: EASE_OUT }
          }
          className="border-b border-[var(--border-hairline)] pb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.06em] sm:tracking-[0.08em] tabular-nums"
        >
          <div className="inline-flex items-center gap-2 min-w-0">
            <span
              className="inline-block h-2 w-2 rounded-full bg-[var(--status-live)] shrink-0"
              aria-hidden="true"
            />
            <span className="text-[var(--ink-secondary)] leading-snug">
              AVAILABLE FOR FULL-STACK &amp; FRONTEND ROLES
            </span>
          </div>

          <span
            aria-label="Dhaka local time"
            className="sm:hidden text-[var(--ink-muted)] shrink-0"
          >
            DHAKA · {mounted && timeString ? timeString : "--:--:-- --"} GMT+6
          </span>
          <span className="hidden sm:inline text-[var(--ink-muted)] shrink-0">
            DHAKA, BD · REMOTE WORLDWIDE
          </span>
        </motion.div>

        {/* Balanced 12-Col Split Hero (Eliminates Empty Right Void) */}
        <div className="my-auto grid grid-cols-1 lg:grid-cols-12 gap-y-8 sm:gap-y-10 lg:gap-x-10 xl:gap-x-12 items-center">
          {/* Left 7 Columns: Monumental Display Lockup + Upright Lead + Staggered CTAs */}
          <div className="lg:col-span-7 min-w-0">
            <h1
              id="hero-heading"
              className="editorial-h1 font-display font-bold uppercase text-[var(--ink-primary)]"
            >
              <span data-hero-line="1" className="block">
                <MaskedText as="span" immediate lines={["NILOY KUMAR"]} />
              </span>
              <span className="sr-only"> </span>
              <span data-hero-line="2" className="block mt-0.5 md:mt-1">
                <MaskedText
                  as="span"
                  immediate
                  delay={STAGGER.hero}
                  lines={["MOHONTA"]}
                />
              </span>
            </h1>

            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : {
                      duration: DURATION.drawer,
                      delay: STAGGER.hero * 2,
                      ease: EASE_OUT,
                    }
              }
              className="mt-4 sm:mt-5 md:mt-6 font-sans text-[clamp(0.95rem,1.25vw,1.125rem)] leading-[1.6] text-[var(--ink-secondary)] max-w-[58ch] will-change-transform"
            >
              Full-Stack Software Engineer building production SaaS platforms,
              multi-tenant RBAC backends, and sub-1.5s web systems across
              Next.js, TypeScript, NestJS, PostgreSQL, and MongoDB.
            </motion.p>

            {/* Staggered B6 Action Bar (45ms cadence) */}
            <div className="mt-6 sm:mt-7 md:mt-8 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : {
                        duration: DURATION.drawer,
                        delay: STAGGER.hero * 3,
                        ease: EASE_OUT,
                      }
                }
                className="will-change-transform"
              >
                <motion.button
                  type="button"
                  onClick={handleExploreWork}
                  variants={PRESS_VARIANTS}
                  initial="rest"
                  animate="rest"
                  whileHover={canHover && !reduceMotion ? "hover" : undefined}
                  whileTap={reduceMotion ? undefined : "tap"}
                  transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                  className="w-full sm:w-auto min-h-[44px] px-3 sm:px-5 py-2.5 rounded-lg btn-primary-optical inline-flex items-center justify-center gap-2 font-mono text-[12px] font-medium uppercase tracking-[0.07em] whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                >
                  <span>Explore Work</span>
                  <motion.span
                    variants={ARROW_NUDGE_Y_DOWN}
                    className="inline-flex shrink-0 will-change-transform"
                    aria-hidden="true"
                  >
                    <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </motion.span>
                </motion.button>
              </motion.div>

              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : {
                        duration: DURATION.drawer,
                        delay: STAGGER.hero * 4,
                        ease: EASE_OUT,
                      }
                }
                className="will-change-transform"
              >
                <motion.a
                  href="/niloy.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open Resume PDF"
                  variants={PRESS_VARIANTS}
                  initial="rest"
                  animate="rest"
                  whileHover={canHover && !reduceMotion ? "hover" : undefined}
                  whileTap={reduceMotion ? undefined : "tap"}
                  transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                  className="w-full sm:w-auto min-h-[44px] px-3 sm:px-5 py-2.5 rounded-lg btn-optical inline-flex items-center justify-center gap-2 font-mono text-[12px] font-medium uppercase tracking-[0.07em] whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                >
                  <span>Resume PDF</span>
                  <motion.span
                    variants={ARROW_NUDGE_X}
                    className="inline-flex shrink-0 will-change-transform"
                    aria-hidden="true"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </motion.span>
                </motion.a>
              </motion.div>

              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : {
                        duration: DURATION.drawer,
                        delay: STAGGER.hero * 5,
                        ease: EASE_OUT,
                      }
                }
                className="col-span-2 sm:col-span-1 will-change-transform"
              >
                <CopyEmailButton className="w-full sm:w-auto" />
              </motion.div>
            </div>
          </div>

          {/* Right 5 Columns: Interactive Auto-Cycling Featured Project Plate Stack */}
          <div className="lg:col-span-5 min-w-0">
            <HeroShowcaseStack
              projects={featuredProjects}
              onOpenTeardown={(project) => onOpenTeardown?.(project)}
            />
          </div>
        </div>

        {/* Bottom Verified Track-Record Bar */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                  duration: DURATION.drawer,
                  delay: STAGGER.hero * 6,
                  ease: EASE_OUT,
                }
          }
          className="border-t border-[var(--border-hairline)] pt-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-x-6 gap-y-1.5 sm:gap-y-2 font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.07em] sm:tracking-[0.08em] tabular-nums"
        >
          <p className="text-[var(--ink-secondary)] flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-2.5 gap-y-1">
            <span className="text-[var(--ink-primary)] font-medium">
              SCHOLARPASS
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[var(--ink-muted)]">
              ·
            </span>
            <span>
              TRIPBOOKING.AI{" "}
              <span className="text-[var(--ink-primary)]">3.2s → 1.5s LCP</span>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[var(--ink-muted)]">
              ·
            </span>
            <span className="text-[var(--ink-primary)]">
              {resolvedLiveAppCount} LIVE SYSTEMS
            </span>
          </p>

          <p className="text-[var(--ink-muted)]">
            B.SC. CSE @ DIU · IN PROGRESS
          </p>
        </motion.div>
      </div>
    </section>
  );
}
