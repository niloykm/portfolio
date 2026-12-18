"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ArrowUpRight, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { formatProjectStack, type Project } from "@/data/projects";
import { EASE_EDITORIAL } from "@/lib/motion";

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
  const shouldReduceMotion = useReducedMotion();
  const { stop, start } = useSmoothScroll();
  const [mounted, setMounted] = useState(false);

  const drawerRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const triggerElementRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Capture trigger focus, lock body/Lenis scroll, handle Escape & Tab focus trap, and restore focus on close.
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
        returnFocusTo ||
        (document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    stop();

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
      document.body.style.overflow = previousOverflow;
      start();
    };
  }, [project, returnFocusTo, stop, start]);

  if (!mounted) return null;

  const decisions =
    project?.architectureHighlights && project.architectureHighlights.length > 0
      ? project.architectureHighlights
      : project?.highlights ?? [];

  const stackLine = project ? formatProjectStack(project.techStack) : "";

  return createPortal(
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-[70] flex justify-end">
          {/* Solid Matte Scrim */}
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.36, ease: EASE_EDITORIAL }
            }
            className="fixed inset-0 bg-[var(--scrim)]"
          />

          {/* Right-Anchored Technical Teardown Sheet */}
          <motion.aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="teardown-drawer-title"
            initial={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
            animate={shouldReduceMotion ? { opacity: 1 } : { x: "0%" }}
            exit={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.52, ease: EASE_EDITORIAL }
            }
            className="relative z-10 w-full sm:max-w-[560px] h-[100dvh] bg-[var(--bg-surface)] text-[var(--ink-primary)] border-l-0 sm:border-l border-[var(--border-hairline)] flex flex-col overflow-hidden"
          >
            {/* Top Sticky Header Bar */}
            <div className="px-4 sm:px-6 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3 shrink-0 bg-[var(--bg-surface)]">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-mono text-[12px] text-[var(--accent)] tabular-nums shrink-0">
                  {projectNumber}
                </span>
                <span className="font-display font-semibold text-[0.9375rem] sm:text-base text-[var(--ink-primary)] truncate">
                  {project.title}
                </span>
                <span className="hidden sm:inline font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] truncate">
                  / {project.category}
                </span>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close technical teardown"
                className="min-h-[44px] min-w-[44px] px-3.5 inline-flex items-center justify-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-hover)] active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-200 font-mono text-[12px] uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] shrink-0"
              >
                <span className="sm:hidden">CLOSE</span>
                <span className="hidden sm:inline">ESC</span>
                <X className="w-4 h-4 shrink-0" strokeWidth={1.25} aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto overscroll-contain"
            >
              {/* Title & Summary */}
              <div className="px-6 pt-6 pb-5 border-b border-[var(--border-hairline)]">
                <h2
                  id="teardown-drawer-title"
                  className="editorial-h3 font-display font-semibold text-[var(--ink-primary)]"
                >
                  {project.title}
                </h2>
                <p className="mt-2 text-[clamp(0.9375rem,1vw,1rem)] leading-[1.6] text-[var(--ink-secondary)] max-w-[65ch]">
                  {project.description}
                </p>
              </div>

              {/* 16:10 Live Frame */}
              <div className="px-6 py-6 border-b border-[var(--border-hairline)] bg-[var(--bg-paper)]">
                <div className="relative w-full aspect-[16/10] overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                  <Image
                    src={project.image}
                    alt={
                      project.imageAlt ||
                      `${project.title} live deployment preview`
                    }
                    fill
                    sizes="(min-width: 640px) 512px, 92vw"
                    className="object-cover object-top"
                  />
                </div>
              </div>

              {/* 4 Structured 1px-Ruled Sections */}
              <div className="divide-y divide-[var(--border-hairline)]">
                <section className="px-6 py-6">
                  <h3 className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums mb-3">
                    01 Architecture
                  </h3>
                  <p className="text-[clamp(0.9375rem,1vw,1rem)] leading-[1.6] text-[var(--ink-primary)] max-w-[65ch]">
                    {project.teardown.architecture}
                  </p>
                  {project.teardown.problemSolved && (
                    <p className="mt-3 text-[clamp(0.9375rem,1vw,1rem)] leading-[1.6] text-[var(--ink-secondary)] max-w-[65ch]">
                      {project.teardown.problemSolved}
                    </p>
                  )}
                </section>

                <section className="px-6 py-6">
                  <h3 className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums mb-3">
                    02 Key Engineering Decisions
                  </h3>
                  <ul className="space-y-3">
                    {decisions.map((item, idx) => (
                      <li
                        key={`${project.id}-decision-${idx}`}
                        className="flex items-start gap-3 text-[clamp(0.9375rem,1vw,1rem)] leading-[1.6] text-[var(--ink-secondary)] max-w-[65ch]"
                      >
                        <span
                          aria-hidden="true"
                          className="font-mono text-[12px] text-[var(--accent)] tabular-nums mt-1 shrink-0"
                        >
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="px-6 py-6">
                  <h3 className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums mb-3">
                    03 Measurable Outcome
                  </h3>
                  <p className="text-[clamp(0.9375rem,1vw,1rem)] leading-[1.6] text-[var(--ink-secondary)] max-w-[65ch]">
                    {project.teardown.performanceChallenges}
                  </p>
                </section>

                <section className="px-6 py-6">
                  <h3 className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums mb-3">
                    04 Stack Specification
                  </h3>
                  <p className="font-mono text-[12px] uppercase tracking-[0.08em] leading-[1.7] text-[var(--ink-primary)] tabular-nums">
                    {stackLine}
                  </p>
                </section>
              </div>
            </div>

            {/* Bottom CTA Bar (Visit Live Deployment only — zero GitHub/source links) */}
            <div className="px-6 py-4 border-t border-[var(--border-hairline)] bg-[var(--bg-paper)] shrink-0">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] px-5 py-3 inline-flex items-center justify-between bg-[var(--ink-primary)] text-[var(--bg-paper)] hover:bg-[var(--accent)] active:scale-[0.98] transition-[background-color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <span>Visit Live Deployment</span>
                <ArrowUpRight
                  className="w-4 h-4 shrink-0"
                  strokeWidth={1.25}
                  aria-hidden="true"
                />
              </a>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
