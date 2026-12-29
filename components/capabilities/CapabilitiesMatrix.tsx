"use client";

import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { HairlineRule, MaskedText } from "@/components/motion";
import SectionRail from "@/components/SectionRail";
import {
  DURATION,
  EASE_OUT,
  SPRING_TACTILE,
  TAP_SCALE,
  useReducedMotionSafe,
} from "@/lib/motion";

interface CapabilityItem {
  index: string;
  title: string;
  stack: readonly string[];
  bullets: readonly string[];
}

const CAPABILITY_ITEMS: readonly CapabilityItem[] = [
  {
    index: "01",
    title: "Frontend Systems & UI Engineering",
    stack: ["React 19", "Next.js App Router", "TypeScript", "Tailwind CSS"],
    bullets: [
      "Server-first Next.js App Router, streaming SSR/ISR, and deterministic client state flows.",
      "Strict TypeScript contracts paired with modular, accessible design systems.",
      "Core Web Vitals engineering delivering sub-1.5s LCP and zero-CLS layouts across 320px+ viewports.",
    ],
  },
  {
    index: "02",
    title: "Backend Services & Auth Architecture",
    stack: ["NestJS", "Node.js", "Express", "JWT RBAC"],
    bullets: [
      "Multi-tenant JWT and OAuth 2.0 RBAC guards isolating role workflows across portals.",
      "Schema-validated request boundaries, rate limiting, and structured API error contracts.",
      "Concurrency-safe mutations, asynchronous webhooks, and idempotent retry pipelines.",
    ],
  },
  {
    index: "03",
    title: "Database Modeling & Query Tuning",
    stack: ["PostgreSQL", "MongoDB", "Prisma", "TypeORM"],
    bullets: [
      "ACID transactional locks preventing double-bookings and negative-stock race conditions.",
      "Compound-indexed MongoDB aggregation pipelines cutting catalog query latency by 30%.",
      "Batched ORM loaders eliminating N+1 queries with clean migrations and audit ledgers.",
    ],
  },
  {
    index: "04",
    title: "Infrastructure, CI/CD & E2E Quality",
    stack: ["Docker", "GitHub Actions", "Playwright", "WCAG AA"],
    bullets: [
      "Dockerized multi-service builds with automated GitHub Actions and Vercel release checks.",
      "Playwright E2E suites verifying critical user journeys, focus traps, and zero-error rendering.",
      "WCAG AA color contrast, full keyboard navigation, and reduced-motion compliance.",
    ],
  },
];

export default function CapabilitiesMatrix() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [openIndex, setOpenIndex] = useState<string | null>("01");
  const reduceMotion = useReducedMotionSafe();

  const handleToggle = (index: string) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-labelledby="services-heading"
      className="bg-[var(--bg-canvas)] text-[var(--ink-primary)] scroll-mt-14"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14">
        <HairlineRule />
      </div>

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-x-10">
          {/* Sticky Left Architectural Rail */}
          <SectionRail
            index="03"
            label="CAPABILITIES"
            sectionRef={sectionRef}
            meta={`${String(CAPABILITY_ITEMS.length).padStart(2, "0")} CORE DOMAINS`}
            description="End-to-end engineering ownership from database schema and auth guards to 60fps UI delivery."
          />

          {/* Main 9-Column Capabilities Accordion */}
          <div className="lg:col-span-9 min-w-0">
            <MaskedText
              as="h2"
              id="services-heading"
              className="editorial-h2 font-display font-bold text-[var(--ink-primary)]"
              lines={["Technical Capabilities & Architecture"]}
            />
            <p className="mt-3 font-sans text-[1rem] md:text-[1.0625rem] leading-[1.6] text-[var(--ink-secondary)] max-w-[60ch]">
              Full-stack architecture, security boundaries, query tuning, and
              browser-verified delivery.
            </p>

            <div className="mt-9 md:mt-11 space-y-3">
              {CAPABILITY_ITEMS.map((item) => {
                const isOpen = openIndex === item.index;
                const triggerId = `capability-trigger-${item.index}`;
                const panelId = `capability-panel-${item.index}`;

                return (
                  <motion.div
                    key={item.index}
                    layout={reduceMotion ? false : "position"}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { duration: DURATION.panel, ease: EASE_OUT }
                    }
                    data-capability-row={item.index}
                    data-expanded={isOpen ? "true" : "false"}
                    className={`group rounded-xl optical-frame overflow-hidden transition-[background-color,border-color] duration-fast ease-ui will-change-transform ${
                      isOpen
                        ? "bg-[var(--bg-raised)] border-[var(--accent-border)]"
                        : "bg-[var(--bg-raised)] hover:border-[var(--accent-border)]"
                    }`}
                  >
                    <h3>
                      <motion.button
                        type="button"
                        id={triggerId}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        whileTap={
                          reduceMotion ? undefined : { scale: TAP_SCALE.default }
                        }
                        transition={
                          reduceMotion ? { duration: 0 } : SPRING_TACTILE
                        }
                        onClick={() => handleToggle(item.index)}
                        className="w-full min-h-[72px] px-5 md:px-6 py-4 md:py-5 text-left flex items-center justify-between gap-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] will-change-transform"
                      >
                        <span className="flex items-baseline gap-3.5 md:gap-5 min-w-0">
                          <span
                            className={`font-mono text-[12px] uppercase tracking-[0.08em] tabular-nums shrink-0 transition-colors duration-fast ease-ui ${
                              isOpen
                                ? "text-[var(--accent)] font-medium"
                                : "text-[var(--ink-muted)] group-hover:text-[var(--accent)]"
                            }`}
                          >
                            {item.index}
                          </span>

                          <span className="font-display font-semibold text-[clamp(1.125rem,2vw,1.625rem)] leading-[1.2] tracking-[-0.02em] text-[var(--ink-primary)] group-hover:text-[var(--accent-hover)] transition-colors duration-fast ease-ui">
                            {item.title}
                          </span>
                        </span>

                        <span
                          aria-hidden="true"
                          className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border shrink-0 transition-colors duration-fast ease-ui ${
                            isOpen
                              ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                              : "border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] group-hover:border-[var(--accent-border)] group-hover:text-[var(--accent)]"
                          }`}
                        >
                          <motion.span
                            animate={{ rotate: isOpen ? 45 : 0 }}
                            transition={
                              reduceMotion
                                ? { duration: 0 }
                                : { duration: DURATION.fast, ease: EASE_OUT }
                            }
                            className="inline-flex items-center justify-center will-change-transform"
                          >
                            <Plus className="w-4 h-4" strokeWidth={1.5} />
                          </motion.span>
                        </span>
                      </motion.button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={triggerId}
                          key={`panel-${item.index}`}
                          initial={
                            reduceMotion
                              ? { opacity: 1 }
                              : {
                                  opacity: 0,
                                  y: -6,
                                  clipPath: "inset(0% 0% 100% 0%)",
                                }
                          }
                          animate={{
                            opacity: 1,
                            y: 0,
                            clipPath: "inset(0% 0% 0% 0%)",
                          }}
                          exit={
                            reduceMotion
                              ? { opacity: 0 }
                              : {
                                  opacity: 0,
                                  y: -4,
                                  clipPath: "inset(0% 0% 100% 0%)",
                                }
                          }
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { duration: DURATION.panel, ease: EASE_OUT }
                          }
                          className="overflow-hidden will-change-transform"
                        >
                          <div className="px-5 md:px-6 pb-6 pt-1 border-t border-[var(--border-hairline)]">
                            <ul className="mt-4 space-y-3 max-w-[62ch]">
                              {item.bullets.map((bullet, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-3 text-[0.95rem] leading-[1.6] text-[var(--ink-secondary)]"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="mt-[0.68em] h-px w-3 bg-[var(--accent)] shrink-0"
                                  />
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>

                            <ul className="mt-5 flex flex-wrap gap-1.5">
                              {item.stack.map((tech) => (
                                <li
                                  key={tech}
                                  className="px-2.5 py-1 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-hairline)] font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-primary)]"
                                >
                                  {tech}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
