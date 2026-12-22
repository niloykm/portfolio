"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Project } from "@/data/projects";
import { EASE_OUT, SPRING_PILL } from "@/lib/motion";
import ProjectLogoBadge from "@/components/work/ProjectLogo";

export interface HeroShowcaseStackProps {
  projects: Project[];
  onOpenTeardown: (project: Project) => void;
}

const CYCLE_INTERVAL_MS = 4500;

/**
 * Right-side interactive featured project plate stack for the Hero split.
 * Auto-cycles every 4.5s, pauses on hover/focus/reduced-motion, renders crisp
 * 16:10 live screenshots (zero fake browser chrome or macOS dots), bespoke
 * project SVG badge, live status dot, and direct Live Demo / Teardown actions.
 */
export default function HeroShowcaseStack({
  projects,
  onOpenTeardown,
}: HeroShowcaseStackProps) {
  const shouldReduceMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const reduceMotion = hasMounted && Boolean(shouldReduceMotion);
  const count = projects.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;
  const activeProject = count > 0 ? projects[safeIndex] : null;

  useEffect(() => {
    if (!hasMounted || reduceMotion || isPaused || count <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, CYCLE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [hasMounted, reduceMotion, isPaused, count]);

  if (!activeProject) return null;

  const indexLabel = `${String(safeIndex + 1).padStart(2, "0")} / ${String(
    count
  ).padStart(2, "0")}`;

  return (
    <motion.div
      data-hero-showcase="true"
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 0.56, delay: 0.14, ease: EASE_OUT }
      }
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="relative w-full max-w-[540px] lg:max-w-none mx-auto will-change-transform"
    >
      {/* Subtle layered depth plate behind active showcase (no fake browser chrome) */}
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute -top-2.5 left-3 right-3 h-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] opacity-55"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute -top-1.5 left-1.5 right-1.5 h-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-raised)] opacity-85"
      />

      {/* Primary Raised Optical Plate */}
      <div className="relative rounded-xl bg-[var(--bg-raised)] optical-frame p-2.5 sm:p-3">
        {/* Plate Header: Project SVG Logo + Name + Live Status Pill */}
        <div className="flex items-center justify-between gap-3 px-1 pb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <ProjectLogoBadge
              projectId={activeProject.id}
              size="sm"
              active
            />
            <div className="min-w-0">
              <p className="font-display font-semibold text-[0.9375rem] leading-tight text-[var(--ink-primary)] truncate">
                {activeProject.title}
              </p>
              <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] truncate">
                {activeProject.category}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-hairline)] font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-secondary)]">
              <span
                className="w-1.5 h-1.5 rounded-full bg-[var(--status-live)] shrink-0"
                aria-hidden="true"
              />
              <span>LIVE</span>
            </span>
            <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums">
              {indexLabel}
            </span>
          </div>
        </div>

        {/* Crisp 16:10 Live Screenshot Viewport with Clip-Path + Scale Crossfade */}
        <div className="relative w-full aspect-[16/10] overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={activeProject.id}
              data-showcase-slide={activeProject.id}
              initial={
                reduceMotion
                  ? { opacity: 1 }
                  : {
                      opacity: 0,
                      scale: 0.96,
                      clipPath: "inset(0% 0% 100% 0%)",
                      zIndex: 2,
                    }
              }
              animate={{
                opacity: 1,
                scale: 1,
                clipPath: "inset(0% 0% 0% 0%)",
                zIndex: 2,
              }}
              exit={
                reduceMotion
                  ? { opacity: 0, zIndex: 1 }
                  : {
                      opacity: 0,
                      scale: 1.02,
                      zIndex: 1,
                    }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.42, ease: EASE_OUT }
              }
              className="absolute inset-0 will-change-transform"
            >
              <Image
                src={activeProject.image}
                alt={
                  activeProject.imageAlt ||
                  `${activeProject.title} live production interface`
                }
                width={1280}
                height={800}
                priority={safeIndex === 0}
                sizes="(min-width: 1024px) 42vw, 94vw"
                className="w-full h-full object-cover object-top"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Summary + Quick Actions */}
        <div className="pt-3 px-1 flex flex-col gap-3">
          <p className="text-[0.875rem] leading-[1.5] text-[var(--ink-secondary)] line-clamp-2 min-h-[2.625rem]">
            {activeProject.tagline}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Compact Interactive Plate Selector */}
            <div
              role="tablist"
              aria-label="Featured showcase projects"
              className="inline-flex items-center gap-1"
            >
              {projects.map((proj, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`Preview ${proj.title}`}
                    onClick={() => setActiveIndex(idx)}
                    className="relative min-w-[32px] min-h-[36px] inline-flex items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)]"
                  >
                    <span
                      className={`relative h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                        isSelected
                          ? "w-6 bg-[var(--border-hairline)] overflow-hidden"
                          : "w-1.5 bg-[var(--border-hairline)] hover:bg-[var(--ink-muted)]"
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="hero-showcase-dot"
                          transition={
                            reduceMotion ? { duration: 0 } : SPRING_PILL
                          }
                          className="absolute inset-0 rounded-full bg-[var(--accent)]"
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={activeProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group min-h-[38px] px-3 py-1.5 rounded-lg btn-primary-optical inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.07em] whitespace-nowrap"
              >
                <span>Live Demo</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-[3px]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>

              <button
                type="button"
                onClick={() => onOpenTeardown(activeProject)}
                className="group min-h-[38px] px-3 py-1.5 rounded-lg btn-optical inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.07em] whitespace-nowrap"
              >
                <span>Teardown</span>
                <Plus
                  className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:rotate-90"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
