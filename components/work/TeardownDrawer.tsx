"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ArrowUpRight, X } from "lucide-react";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import type { Project } from "@/data/projects";
import {
  ARROW_NUDGE_X,
  DURATION,
  EASE_DRAWER,
  EASE_OUT,
  PRESS_VARIANTS,
  SPRING_TACTILE,
  TAP_SCALE,
  useCanHover,
  useReducedMotionSafe,
} from "@/lib/motion";
import { acquireScrollLock, releaseScrollLock } from "@/lib/scrollLock";
import ProjectLogoBadge from "./ProjectLogo";

export interface TeardownDrawerProps {
  project: Project | null;
  projectNumber?: string;
  onClose: () => void;
  returnFocusTo?: HTMLElement | null;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

export default function TeardownDrawer({
  project,
  projectNumber = "01",
  onClose,
  returnFocusTo = null,
}: TeardownDrawerProps) {
  const reduceMotion = useReducedMotionSafe();
  const canHover = useCanHover();
  const { stop, start } = useSmoothScroll();
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const drawerRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const triggerElementRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const returnFocusToRef = useRef(returnFocusTo);
  const stopRef = useRef(stop);
  const startRef = useRef(start);
  const isScrollLockedRef = useRef(false);
  const dragY = useMotionValue(0);
  const dragStartRef = useRef<{ y: number; time: number } | null>(null);

  const isOpen = Boolean(project);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    returnFocusToRef.current = returnFocusTo;
  }, [returnFocusTo]);

  useEffect(() => {
    stopRef.current = stop;
    startRef.current = start;
  }, [stop, start]);

  const unlockBodyScroll = useCallback(() => {
    if (!isScrollLockedRef.current) return;
    isScrollLockedRef.current = false;
    releaseScrollLock();
    startRef.current();
  }, []);

  useEffect(() => {
    setMounted(true);
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Reset drag offset whenever a new project opens or drawer closes
  useEffect(() => {
    dragY.set(0);
    dragStartRef.current = null;
  }, [project, dragY]);

  const handleDragStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isMobile || reduceMotion || e.touches.length !== 1) return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    dragStartRef.current = {
      y: e.touches[0].clientY,
      time: performance.now(),
    };
  };

  const handleDragMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const startState = dragStartRef.current;
    if (!startState || !isMobile || reduceMotion || e.touches.length !== 1) return;
    const rawDelta = e.touches[0].clientY - startState.y;
    if (rawDelta >= 0) {
      dragY.set(rawDelta);
    } else {
      // Gently damp upward over-drag
      dragY.set(Math.max(-16, rawDelta * 0.15));
    }
  };

  const handleDragEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startState = dragStartRef.current;
    dragStartRef.current = null;
    if (!startState || !isMobile || reduceMotion) return;
    const endY = e.changedTouches[0]?.clientY ?? startState.y;
    const delta = endY - startState.y;
    const elapsedSec = Math.max(0.016, (performance.now() - startState.time) / 1000);
    const velocity = delta / elapsedSec;

    if (delta > 90 || (delta > 30 && velocity > 450)) {
      onCloseRef.current();
    } else {
      animate(dragY, 0, SPRING_TACTILE);
    }
  };

  // Lock body scroll independently of project switches; always restore on close or unmount.
  useEffect(() => {
    if (!isOpen) {
      unlockBodyScroll();
      return;
    }

    if (!isScrollLockedRef.current) {
      acquireScrollLock();
      isScrollLockedRef.current = true;
      stopRef.current();
    }

    return () => {
      unlockBodyScroll();
    };
  }, [isOpen, unlockBodyScroll]);

  // Guaranteed unmount failsafe so body scroll cannot remain locked.
  useEffect(() => {
    return () => {
      unlockBodyScroll();
    };
  }, [unlockBodyScroll]);

  // Capture trigger focus, handle Escape & Tab focus trap, and restore focus on close.
  useEffect(() => {
    if (!project) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        const targetToFocus = triggerElementRef.current;
        triggerElementRef.current = null;
        if (targetToFocus && targetToFocus.isConnected) {
          window.requestAnimationFrame(() => {
            targetToFocus.focus();
          });
        }
      }
      return;
    }

    if (!wasOpenRef.current) {
      wasOpenRef.current = true;
      triggerElementRef.current =
        returnFocusToRef.current ||
        (document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null);
    }

    const focusTimer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === "Tab" && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter(
          (el) =>
            !el.hasAttribute("disabled") &&
            el.getAttribute("aria-hidden") !== "true" &&
            el.offsetParent !== null
        );

        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || !drawerRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !drawerRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project]);

  if (!mounted) return null;

  const decisions =
    project?.architectureHighlights && project.architectureHighlights.length > 0
      ? project.architectureHighlights
      : project?.highlights ?? [];

  return createPortal(
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-[70] flex items-end sm:items-stretch sm:justify-end">
          {/* Solid Matte Scrim */}
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: DURATION.panel, ease: EASE_OUT }
            }
            className="fixed inset-0 bg-[var(--scrim)] backdrop-blur-[2px]"
          />

          {/* Bottom-Sheet (Mobile < 640px) / Right-Anchored Sheet (Desktop >= 640px) */}
          <motion.aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="teardown-drawer-title"
            data-drawer-mode={isMobile ? "bottom-sheet" : "side-sheet"}
            style={isMobile && !reduceMotion ? { y: dragY } : undefined}
            initial={
              reduceMotion
                ? { opacity: 0 }
                : isMobile
                ? { y: "100%", x: 0 }
                : { x: "100%", y: 0 }
            }
            animate={reduceMotion ? { opacity: 1 } : { x: "0%", y: "0%" }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : isMobile
                ? { y: "100%", x: 0 }
                : { x: "100%", y: 0 }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: DURATION.drawer, ease: EASE_DRAWER }
            }
            className="relative z-10 w-full sm:max-w-[580px] h-[92dvh] max-h-[92dvh] sm:h-[100dvh] sm:max-h-none bg-[var(--bg-raised)] text-[var(--ink-primary)] border-t sm:border-t-0 sm:border-l border-[var(--border-hairline)] shadow-[inset_0_1px_0_var(--specular-top)] flex flex-col overflow-hidden rounded-t-2xl sm:rounded-none will-change-transform"
          >
            {/* Top Sticky Header Bar (Drag-to-dismiss handle on mobile) */}
            <div
              onTouchStart={handleDragStart}
              onTouchMove={handleDragMove}
              onTouchEnd={handleDragEnd}
              onTouchCancel={handleDragEnd}
              className="border-b border-[var(--border-hairline)] shrink-0 bg-[var(--bg-raised)] touch-none sm:touch-auto select-none sm:select-auto"
            >
              <div
                aria-hidden="true"
                className="sm:hidden mx-auto mt-2.5 mb-0.5 h-1 w-10 rounded-full bg-[var(--border-input)]"
              />
              <div className="px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <ProjectLogoBadge projectId={project.id} size="sm" active />
                  <span className="font-mono text-[12px] text-[var(--accent)] tabular-nums shrink-0">
                    {projectNumber}
                  </span>
                  <span className="font-display font-semibold text-[0.9375rem] sm:text-base text-[var(--ink-primary)] truncate">
                    {project.title}
                  </span>
                </div>

                <motion.button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  whileTap={
                    reduceMotion ? undefined : { scale: TAP_SCALE.default }
                  }
                  transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                  aria-label="Close technical teardown"
                  className="btn-optical min-h-[44px] min-w-[44px] px-3 rounded-lg inline-flex items-center justify-center gap-1.5 font-mono text-[12px] uppercase tracking-[0.07em] shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                >
                  <span className="sm:hidden">CLOSE</span>
                  <span className="hidden sm:inline">ESC</span>
                  <X
                    className="w-4 h-4 shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </motion.button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              {/* Title & Summary */}
              <div className="px-4 sm:px-6 pt-5 sm:pt-6 pb-5 border-b border-[var(--border-hairline)]">
                <div className="flex items-center gap-3">
                  <ProjectLogoBadge projectId={project.id} size="lg" active />
                  <div className="min-w-0">
                    <h2
                      id="teardown-drawer-title"
                      className="editorial-h3 font-display font-semibold text-[var(--ink-primary)]"
                    >
                      {project.title}
                    </h2>
                    <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                      {project.category} · {project.description}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-[0.95rem] leading-[1.6] text-[var(--ink-secondary)] max-w-[62ch]">
                  {project.tagline}
                </p>
              </div>

              {/* 16:10 Live Screenshot Frame */}
              <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                <div className="relative w-full aspect-[16/10] overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                  <Image
                    src={project.image}
                    alt={
                      project.imageAlt ||
                      `${project.title} live deployment preview`
                    }
                    width={1280}
                    height={800}
                    sizes="(min-width: 640px) 532px, 92vw"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              {/* 4 Structured Sections */}
              <div className="divide-y divide-[var(--border-hairline)]">
                <motion.section
                  data-teardown-section="01"
                  initial={
                    reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : {
                          duration: DURATION.panel,
                          delay: 0.08,
                          ease: EASE_OUT,
                        }
                  }
                  className="px-4 sm:px-6 py-5 sm:py-6 will-change-transform"
                >
                  <h3 className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--accent)] tabular-nums mb-3">
                    01 / Architecture
                  </h3>
                  <p className="text-[0.95rem] leading-[1.6] text-[var(--ink-primary)] max-w-[62ch]">
                    {project.teardown.architecture}
                  </p>
                  {project.teardown.problemSolved && (
                    <p className="mt-3 text-[0.9375rem] leading-[1.6] text-[var(--ink-secondary)] max-w-[62ch]">
                      {project.teardown.problemSolved}
                    </p>
                  )}
                </motion.section>

                <motion.section
                  data-teardown-section="02"
                  initial={
                    reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : {
                          duration: DURATION.panel,
                          delay: 0.14,
                          ease: EASE_OUT,
                        }
                  }
                  className="px-4 sm:px-6 py-5 sm:py-6 will-change-transform"
                >
                  <h3 className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--accent)] tabular-nums mb-3">
                    02 / Key Engineering Decisions
                  </h3>
                  <ul className="space-y-3">
                    {decisions.map((item, idx) => (
                      <li
                        key={`${project.id}-decision-${idx}`}
                        className="flex items-start gap-3 text-[0.9375rem] leading-[1.6] text-[var(--ink-secondary)] max-w-[62ch]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[0.65em] h-px w-3 bg-[var(--accent)] shrink-0"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.section>

                <motion.section
                  data-teardown-section="03"
                  initial={
                    reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : {
                          duration: DURATION.panel,
                          delay: 0.2,
                          ease: EASE_OUT,
                        }
                  }
                  className="px-4 sm:px-6 py-5 sm:py-6 will-change-transform"
                >
                  <h3 className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--accent)] tabular-nums mb-3">
                    03 / Measurable Outcome
                  </h3>
                  <p className="text-[0.95rem] leading-[1.6] text-[var(--ink-secondary)] max-w-[62ch]">
                    {project.teardown.performanceChallenges}
                  </p>
                </motion.section>

                <motion.section
                  data-teardown-section="04"
                  initial={
                    reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : {
                          duration: DURATION.panel,
                          delay: 0.26,
                          ease: EASE_OUT,
                        }
                  }
                  className="px-4 sm:px-6 py-5 sm:py-6 will-change-transform"
                >
                  <h3 className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--accent)] tabular-nums mb-3">
                    04 / Stack Specification
                  </h3>
                  <ul className="flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <li
                        key={tech}
                        className="px-2.5 py-1 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-hairline)] font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-primary)]"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </motion.section>
              </div>
            </div>

            {/* Bottom CTA Bar (Live Deployment only — zero GitHub source links) */}
            <div className="px-4 sm:px-6 pt-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:py-4 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] shrink-0">
              <motion.a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                variants={PRESS_VARIANTS}
                initial="rest"
                animate="rest"
                whileHover={canHover && !reduceMotion ? "hover" : undefined}
                whileTap={reduceMotion ? undefined : "tap"}
                transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                className="w-full min-h-[48px] px-5 py-3 rounded-lg btn-primary-optical inline-flex items-center justify-between font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
              >
                <span>Visit Live Deployment</span>
                <motion.span
                  variants={ARROW_NUDGE_X}
                  className="inline-flex shrink-0 will-change-transform"
                  aria-hidden="true"
                >
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                </motion.span>
              </motion.a>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
